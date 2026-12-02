import { fail } from '@sveltejs/kit';
import { requireAdmin } from '$lib/server/admin-guard';
import {
	deletePost,
	getLatestBallot,
	listPostsByStatus,
	listSuggestionsByStatus,
	metricsForAllPublished,
	setSuggestionStatus,
	updatePostDraft
} from '$lib/server/resolve/queries';
import { approvePostById, ensureWeeklyBallot, rejectPostById, sendWeeklyDigest } from '$lib/server/resolve/pipeline';
import { hybridSearch } from '$lib/server/search';
import type { Actions, PageServerLoad } from './$types';

// Resolve admin — the owner's draft management surface (spec: "an easy surface
// to manage and contribute to an article in the making"): tab text editing,
// pick management, reasoning trail visibility, approve/reject, ballots,
// suggestion moderation, metrics.

export const load: PageServerLoad = async () => {
	const drafts = await listPostsByStatus(['drafting', 'draft']);
	const scheduled = await listPostsByStatus(['approved']);
	const published = await listPostsByStatus(['published']);
	const metrics = await metricsForAllPublished();
	const ballot = await getLatestBallot();
	const pending = await listSuggestionsByStatus(['pending'], 50);
	const approvedSuggestions = await listSuggestionsByStatus(['approved'], 50);
	const rejected = await listSuggestionsByStatus(['rejected'], 20);

	return {
		drafts,
		scheduled,
		metrics,
		ballot,
		pending,
		approvedSuggestions,
		rejectedCount: rejected.length
	};
};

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

	/** Tab text editing — the owner contributes/rewrites any part in place. */
	savetabs: async ({ request }) => {
		await requireAdmin(request.headers);
		const fd = await request.formData();
		const id = String(fd.get('id') ?? '');
		if (!id) return fail(400, { error: 'missing id' });
		const { getPostById } = await import('$lib/server/resolve/queries');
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

	/** Pick management: search the corpus, swap a pick in. */
	addpick: async ({ request }) => {
		await requireAdmin(request.headers);
		const fd = await request.formData();
		const id = String(fd.get('id') ?? '');
		const query = String(fd.get('query') ?? '').trim();
		const listingId = Number(fd.get('listing_id') ?? 0);
		if (!id) return fail(400, { error: 'missing id' });
		const { getPostById, updatePostDraft } = await import('$lib/server/resolve/queries');
		const post = await getPostById(id);
		if (!post) return fail(400, { error: 'post not found' });
		const tabs = { ...post.tabs, solutions: { intro: post.tabs.solutions?.intro ?? '', items: [...(post.tabs.solutions?.items ?? [])] } };
		if (listingId && query === '__direct__') {
			if (tabs.solutions!.items.some((i) => i.listing_id === listingId)) return { ok: true, added: listingId };
			const { db } = await import('$lib/server/db');
			const { sql } = await import('drizzle-orm');
			const rows = await db.execute<{ id: number; title: string; url: string; domain: string | null; purpose: string | null }>(sql`
				SELECT b.id, b.title, b.url, b.domain, a.purpose
				FROM te9_dev.bookmarks b LEFT JOIN te9_dev.bookmark_analysis a ON a.bookmark_id = b.id
				WHERE b.id = ${listingId}`);
			if (rows[0])
				tabs.solutions!.items.push({ listing_id: rows[0].id, title: rows[0].title, url: rows[0].url, domain: rows[0].domain, note: rows[0].purpose?.slice(0, 200) ?? rows[0].title });
		} else if (query && query !== '__direct__') {
			// no-op probe: the load-time search powers the picker UI instead
			return { ok: true, searched: query };
		}
		await updatePostDraft(id, { tabs });
		return { ok: true, added: listingId };
	},

	removepick: async ({ request }) => {
		await requireAdmin(request.headers);
		const fd = await request.formData();
		const id = String(fd.get('id') ?? '');
		const listingId = Number(fd.get('listing_id') ?? 0);
		if (!id || !listingId) return fail(400, { error: 'missing id' });
		const { getPostById, updatePostDraft } = await import('$lib/server/resolve/queries');
		const post = await getPostById(id);
		if (!post) return fail(400, { error: 'post not found' });
		await updatePostDraft(id, {
			tabs: {
				...post.tabs,
				solutions: {
					intro: post.tabs.solutions?.intro ?? '',
					items: (post.tabs.solutions?.items ?? []).filter((i) => i.listing_id !== listingId)
				}
			}
		});
		return { ok: true, removed: listingId };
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
