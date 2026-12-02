import { fail } from '@sveltejs/kit';
import { requireAdmin } from '$lib/server/admin-guard';
import {
	deletePost,
	getLatestBallot,
	getPostById,
	listPostsByStatus,
	listSuggestionsByStatus,
	metricsForAllPublished,
	setPostStatus,
	setSuggestionStatus,
	updatePostCandidates,
	updatePostDraft
} from '$lib/server/resolve/queries';
import { approvePostById, draftArticle, ensureWeeklyBallot, rejectPostById, runSelection, sendWeeklyDigest } from '$lib/server/resolve/pipeline';
import { getFeedSettings, updateFeedSettings } from '$lib/server/feed/queries';
import { hybridSearch } from '$lib/server/search';
import type { CandidateSet } from '$lib/server/resolve/types';
import type { Actions, PageServerLoad } from './$types';

// Resolve admin — the owner's draft management surface (spec: "an easy surface
// to manage and contribute to an article in the making"): shortlist review
// (choose/edit/swap the analyst's candidates before drafting), tab text
// editing, pick management, reasoning trail visibility, approve/reject,
// ballots, suggestion moderation, metrics.

export const load: PageServerLoad = async () => {
	const shortlists = await listPostsByStatus(['shortlisting', 'shortlist']);
	const drafts = await listPostsByStatus(['drafting', 'draft']);
	const scheduled = await listPostsByStatus(['approved']);
	const published = await listPostsByStatus(['published']);
	const metrics = await metricsForAllPublished();
	const ballot = await getLatestBallot();
	const pending = await listSuggestionsByStatus(['pending'], 50);
	const approvedSuggestions = await listSuggestionsByStatus(['approved'], 50);
	const rejected = await listSuggestionsByStatus(['rejected'], 20);
	const settings = await getFeedSettings();

	return {
		shortlists,
		drafts,
		scheduled,
		metrics,
		ballot,
		pending,
		approvedSuggestions,
		rejectedCount: rejected.length,
		resolvePublic: settings.resolvePublic
	};
};

/** Mutate the stored candidate set (promote/demote/edit-note). */
async function withCandidates(id: string, fn: (c: CandidateSet) => CandidateSet | null): Promise<{ ok: true } | ReturnType<typeof fail>> {
	const post = await getPostById(id);
	if (!post || !post.candidates) return fail(400, { error: 'post has no candidate set' });
	const next = fn(post.candidates);
	if (!next) return fail(400, { error: 'candidate not found' });
	await updatePostCandidates(id, next, post.reasoningTrail);
	return { ok: true };
}

export const actions: Actions = {
	approve: async ({ request }) => {
		await requireAdmin(request.headers);
		const id = String((await request.formData()).get('id') ?? '');
		if (!id) return fail(400, { error: 'missing id' });
		const ok = await approvePostById(id);
		if (!ok) return fail(400, { error: 'post not in a draft state' });
		return { ok: true, approved: id };
	},

	reject: async ({ request }) => {
		await requireAdmin(request.headers);
		const id = String((await request.formData()).get('id') ?? '');
		if (!id) return fail(400, { error: 'missing id' });
		await rejectPostById(id);
		return { ok: true, rejected: id };
	},

	delete: async ({ request }) => {
		await requireAdmin(request.headers);
		const id = String((await request.formData()).get('id') ?? '');
		if (!id) return fail(400, { error: 'missing id' });
		await deletePost(id);
		return { ok: true, deleted: id };
	},

	/** Kick off drafting from the owner-confirmed picks (shortlist state). */
	startdraft: async ({ request }) => {
		await requireAdmin(request.headers);
		const id = String((await request.formData()).get('id') ?? '');
		const post = id ? await getPostById(id) : null;
		if (!post || post.status !== 'shortlist') return fail(400, { error: 'post is not in shortlist state' });
		if ((post.candidates?.picked?.length ?? 0) === 0) return fail(400, { error: 'no confirmed picks' });
		if (post.candidates?.valid === false)
			return fail(400, { error: 'selection invalid — the corpus returned fewer than 4 solutions above 6/10. Re-run the selection before drafting.' });
		void draftArticle(id).catch((e) => console.error('[resolve] background draft failed:', e));
		return { ok: true, drafting: id };
	},

	/** Re-run the selection funnel (validity gate failed / pool drifted). */
	rerunselection: async ({ request }) => {
		await requireAdmin(request.headers);
		const id = String((await request.formData()).get('id') ?? '');
		const post = id ? await getPostById(id) : null;
		if (!post || post.status !== 'shortlist') return fail(400, { error: 'post is not in shortlist state' });
		await setPostStatus(id, 'shortlisting');
		void runSelection(id).catch((e) => console.error('[resolve] background re-selection failed:', e));
		return { ok: true, rerunning: id };
	},

	/** Move an alternate into the confirmed picks. */
	promote: async ({ request }) => {
		await requireAdmin(request.headers);
		const fd = await request.formData();
		const id = String(fd.get('id') ?? '');
		const listingId = Number(fd.get('listing_id') ?? 0);
		if (!id || !listingId) return fail(400, { error: 'missing id' });
		return withCandidates(id, (c) => {
			const i = c.alternates.findIndex((a) => a.listing_id === listingId);
			if (i === -1) return null;
			const alternates = c.alternates.filter((a) => a.listing_id !== listingId);
			const promoted = { ...c.alternates[i] };
			const picked = [...c.picked, promoted];
			return { ...c, picked, alternates };
		});
	},

	/** Move a confirmed pick back to the alternates. */
	demote: async ({ request }) => {
		await requireAdmin(request.headers);
		const fd = await request.formData();
		const id = String(fd.get('id') ?? '');
		const listingId = Number(fd.get('listing_id') ?? 0);
		if (!id || !listingId) return fail(400, { error: 'missing id' });
		return withCandidates(id, (c) => {
			const i = c.picked.findIndex((a) => a.listing_id === listingId);
			if (i === -1) return null;
			const picked = c.picked.filter((a) => a.listing_id !== listingId);
			const demoted = { ...c.picked[i] };
			const alternates = [...c.alternates, demoted].sort((a, b) => b.fit - a.fit);
			return { ...c, picked, alternates };
		});
	},

	/** Edit a candidate's solution-path note. */
	editnote: async ({ request }) => {
		await requireAdmin(request.headers);
		const fd = await request.formData();
		const id = String(fd.get('id') ?? '');
		const listingId = Number(fd.get('listing_id') ?? 0);
		const note = String(fd.get('note') ?? '').trim();
		if (!id || !listingId) return fail(400, { error: 'missing id' });
		return withCandidates(id, (c) => ({
			...c,
			picked: c.picked.map((a) => (a.listing_id === listingId ? { ...a, note } : a)),
			alternates: c.alternates.map((a) => (a.listing_id === listingId ? { ...a, note } : a))
		}));
	},

	/** Tab text editing — the owner contributes/rewrites any part in place. */
	savetabs: async ({ request }) => {
		await requireAdmin(request.headers);
		const fd = await request.formData();
		const id = String(fd.get('id') ?? '');
		if (!id) return fail(400, { error: 'missing id' });
		const post = await getPostById(id);
		if (!post) return fail(400, { error: 'post not found' });
		const grab = (k: string) => String(fd.get(k) ?? '').trim();
		await updatePostDraft(id, {
			title: grab('title') || post.title,
			archetype: grab('archetype') || post.archetype,
			tabs: {
				...post.tabs,
				problem: {
					intro: grab('problem_intro') || post.tabs.problem?.intro || '',
					synopsis: grab('problem_synopsis') || post.tabs.problem?.synopsis || ''
				},
				solutions: {
					intro: grab('solutions_intro') || post.tabs.solutions?.intro || '',
					items: post.tabs.solutions?.items ?? []
				},
				spec: { body: grab('spec_body') || post.tabs.spec?.body || '' },
				'your-take': { prompt: grab('your_take_prompt') || post.tabs['your-take']?.prompt || '' }
			}
		});
		return { ok: true, saved: id };
	},

	resolvepublic: async ({ request }) => {
		await requireAdmin(request.headers);
		const pub = String((await request.formData()).get('resolve_public') ?? '') === 'on';
		await updateFeedSettings({ resolvePublic: pub });
		return { ok: true, resolvePublic: pub };
	},

	sendballot: async ({ request }) => {
		await requireAdmin(request.headers);
		const res = await ensureWeeklyBallot(true);
		if (!res.sent) return fail(400, { error: `ballot not sent — ${res.reason}` });
		return { ok: true, ballotSent: res.ballotWeek };
	},

	senddigest: async ({ request }) => {
		await requireAdmin(request.headers);
		const res = await sendWeeklyDigest(true);
		if (!res.sent) return fail(400, { error: `digest not sent — ${res.reason}` });
		return { ok: true, digestSent: true };
	},

	suggestsearch: async ({ request }) => {
		await requireAdmin(request.headers);
		const fd = await request.formData();
		const id = String(fd.get('id') ?? '');
		const query = String(fd.get('query') ?? '').trim();
		if (!id || !query) return fail(400, { error: 'missing query' });
		const res = await hybridSearch(query, 1, 8);
		return { ok: true, searched: query, results: (res.results ?? []).slice(0, 6).map((r: { id: number; title: string }) => ({ listing_id: r.id, title: r.title })) };
	},

	approveSuggestion: async ({ request }) => {
		await requireAdmin(request.headers);
		const id = String((await request.formData()).get('id') ?? '');
		if (!id) return fail(400, { error: 'missing id' });
		await setSuggestionStatus(id, 'approved');
		return { ok: true, suggestionApproved: id };
	},

	rejectSuggestion: async ({ request }) => {
		await requireAdmin(request.headers);
		const id = String((await request.formData()).get('id') ?? '');
		if (!id) return fail(400, { error: 'missing id' });
		await setSuggestionStatus(id, 'rejected');
		return { ok: true, suggestionRejected: id };
	}
};
