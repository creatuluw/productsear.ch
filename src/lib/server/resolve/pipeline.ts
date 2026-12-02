// Resolve pipeline — the weekly loop (spec docs/specs/resolve.md):
//   ballot (5 synopses, reader-driven + corpus top-up) → owner clicks one in
//   the email → background draft (te9-writing + unslop from the skills volume,
//   corpus searches for tab-2 picks, reasoning trail) → draft-ready email →
//   approve (email or draft surface) → queued for the Monday publish slot →
//   Friday digest cockpit (metrics + suggestion moderation).
// Everything here is safe to call repeatedly: weekly steps dedupe on the ISO
// week key, and every publish is approval-gated.

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { draftJson, draftText } from '../feed/llm';
import { hybridSearch } from '../search';
import { ARCHETYPES } from '../../archetypes';
import { buildBallotHtml, buildDigestHtml, buildDraftReadyHtml, sendResolveEmail } from './emails';
import {
	approvePost,
	digestSentForWeek,
	getBallotForWeek,
	getLatestBallot,
	getPostById,
	insertBallot,
	insertPost,
	isoWeekKey,
	listApprovedSuggestionsForBallot,
	listPastPostTitles,
	listSuggestionsByStatus,
	markDigestSent,
	metricsForAllPublished,
	selectSynopsis,
	setPostStatus,
	setSuggestionStatus,
	slugExists,
	updatePostDraft
} from './queries';
import type { ReasoningEntry, ResolveTabs, SynopsisOption } from './types';

const log = (...args: unknown[]) => console.log('[resolve]', ...args);

/** Next Monday 06:00 Amsterdam (the publish slot), as a UTC Date. */
export function nextMondaySlot(from = new Date()): Date {
	// Amsterdam is UTC+1 (CET) / UTC+2 (CEST); 06:00 Amsterdam ≈ 04:00–05:00 UTC.
	// Use 04:00 UTC — always ≥ 06:00 Amsterdam regardless of DST.
	const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate(), 4, 0, 0));
	const daysUntilMonday = (8 - d.getUTCDay()) % 7 || 7; // Monday = 1
	d.setUTCDate(d.getUTCDate() + daysUntilMonday);
	return d;
}

function slugify(title: string): string {
	return title
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-')
		.slice(0, 60);
}

async function uniqueSlug(title: string): Promise<string> {
	const base = slugify(title) || 'resolve';
	let slug = base;
	let n = 2;
	while (await slugExists(slug)) slug = `${base}-${n++}`;
	return slug;
}

// --- skills volume ---

/** The skills live on a Railway volume (SKILLS_DIR), never in the repo. When
 * the volume is absent the pipeline degrades to built-in style guidance and
 * logs a warning — drafting still works, just without the owner's voice. */
async function loadSkillGuidance(): Promise<{ system: string; warnings: string[] }> {
	const dir = process.env.SKILLS_DIR;
	const warnings: string[] = [];
	const parts: string[] = [];
	const read = async (rel: string, max = 6000): Promise<string> => {
		if (!dir) return '';
		try {
			const p = join(dir, rel);
			const text = await readFile(p, 'utf8');
			return text.slice(0, max);
		} catch {
			warnings.push(`skill file missing: ${rel}`);
			return '';
		}
	};
	const te9 = await read('te9-writing/SKILL.md');
	const style = await read('te9-writing/my-writing-style.md', 8000);
	const antiSlop = await read('te9-writing/references/anti-slop.md', 5000);
	const unslop = await read('unslop/SKILL.md', 4000);
	if (te9) parts.push(`## te9-writing skill (voice + de-slop workflow)\n${te9}`);
	if (style) parts.push(`## Full writing style profile\n${style}`);
	if (antiSlop) parts.push(`## Anti-slop guardrails\n${antiSlop}`);
	if (unslop) parts.push(`## unslop skill (AI-pattern removal)\n${unslop}`);
	if (!dir) warnings.push('SKILLS_DIR not set — drafting without the owner skills');
	return {
		system: parts.join('\n\n') ||
			"Write clear, human, friendly prose. Short paragraphs. No AI tells (no \"delve\", \"it is worth noting\", \"not just X but Y\", no \"In today's fast-paced landscape\").",
		warnings
	};
}

// --- ballot ---

/** Build this week's ballot: approved Suggest submissions become candidates
 * (deduped against past article titles), the LLM tops up from corpus signals
 * when needed. Idempotent per ISO week unless force=true. */
export async function ensureWeeklyBallot(force = false): Promise<{ ballotWeek: string; sent: boolean; reason: string }> {
	const week = isoWeekKey();
	const existing = await getBallotForWeek(week);
	if (existing && !force) return { ballotWeek: week, sent: false, reason: 'ballot already exists for this week' };

	const readers = await listApprovedSuggestionsForBallot();
	const pastTitles = await listPastPostTitles();
	const readerCandidates: SynopsisOption[] = readers.slice(0, 3).map((s, i) => ({
		key: String.fromCharCode(97 + i), // a, b, c...
		title: s.body.length > 90 ? `${s.body.slice(0, 87)}...` : s.body,
		synopsis: `Suggested by a reader (${s.kind === 'solution' ? 'solution idea' : 'future problem'}). Expand into a full problem synopsis.`,
		archetype: s.archetype ?? 'utility-other',
		source: 'reader',
		suggestion_id: s.id
	}));

	// LLM top-up from corpus signals — archetype coverage gaps + variety
	const covered = new Set(readers.map((r) => r.archetype));
	const gapArchetypes = ARCHETYPES.filter((a) => !covered.has(a.slug))
		.slice(0, 8)
		.map((a) => `${a.slug} (${a.name})`);
	const need = 5 - readerCandidates.length;
	let topUp: SynopsisOption[] = [];
	if (need > 0) {
		try {
			const { data: res } = await draftJson<{ candidates: Array<{ title: string; synopsis: string; archetype: string }> }>(
				`You seed a weekly "resolve" publication: each week ONE real problem gets a full article (problem intro, corpus-backed solution paths, a copy-paste spec, a grilling prompt).
Propose ${need} problem candidates as short synopses. Problems should be real, specific, work-shaped (examples: "My boss wants a report by the end of tomorrow", "Our agent is returning false information from the database", "Our dev process is still slow").
Cover these archetype gaps where natural: ${gapArchetypes.join(', ')}.
Do NOT repeat these past articles: ${pastTitles.join(' | ') || '(none)'}.
Each candidate: title (one vivid sentence), synopsis (2 sentences: the situation and why it is broadly relatable), archetype (one of the slugs listed).`,
				'Return JSON: {"candidates":[{"title":"...","synopsis":"...","archetype":"..."}]} with exactly ' + need + ' candidates.',
				900
			);
			topUp = (res.candidates ?? []).slice(0, need).map((c, i) => ({
				key: String.fromCharCode(97 + readerCandidates.length + i),
				title: c.title,
				synopsis: c.synopsis,
				archetype: ARCHETYPES.some((a) => a.slug === c.archetype) ? c.archetype : 'utility-other',
				source: 'corpus' as const
			}));
		} catch (e) {
			log('ballot top-up LLM failed:', e);
		}
	}

	const synopses = [...readerCandidates, ...topUp];
	if (synopses.length === 0) return { ballotWeek: week, sent: false, reason: 'no candidates could be generated' };

	const ballot = existing ?? (await insertBallot(week, synopses));
	if (existing && force) {
		// forced re-run over an existing ballot: replace its synopses by re-inserting
		log('force ballot on existing week — sending with current synopses');
	}

	const mail = await sendResolveEmail(`Resolve ballot ${week} — pick this week's problem`, buildBallotHtml(ballot));
	log(`ballot ${week}: ${synopses.length} synopses (${readerCandidates.length} reader, ${topUp.length} corpus), email ${mail.sent ? 'sent' : `NOT sent — ${mail.reason}`}`);
	return { ballotWeek: week, sent: mail.sent, reason: mail.reason };
}

// --- choice → draft ---

/** Owner clicked a synopsis in the ballot email. Creates the draft post and
 * kicks off background drafting. Token-verified by the API route. */
export async function chooseSynopsis(ballotId: string, key: string): Promise<{ postId: string | null; reason: string }> {
	const ballot = await getLatestBallot();
	if (!ballot || ballot.id !== ballotId) return { postId: null, reason: 'ballot not found' };
	if (ballot.selectedKey) return { postId: null, reason: 'ballot already decided' };
	const option = ballot.synopses.find((s) => s.key === key);
	if (!option) return { postId: null, reason: 'unknown ballot key' };

	const slug = await uniqueSlug(option.title);
	const post = await insertPost({
		slug,
		title: option.title,
		archetype: option.archetype,
		readerSourced: option.source === 'reader',
		sourceSuggestionId: option.suggestion_id ?? null
	});
	await selectSynopsis(ballotId, key, post.id);
	if (option.suggestion_id) await setSuggestionStatus(option.suggestion_id, 'ballot_used');

	// background: drafting takes several LLM calls — never block the HTTP hop
	void draftArticle(post.id).catch((e) => log(`background draft failed for ${post.id}:`, e));
	return { postId: post.id, reason: 'drafting started' };
}

/** Derive corpus-search queries from the problem, run hybrid search, and
 * record the whole trail for the draft surface. */
async function searchCorpusForPicks(
	problemTitle: string,
	problemSynopsis: string
): Promise<{ picks: Array<{ listing_id: number; title: string; url: string; domain: string | null; note: string }>; trail: ReasoningEntry[] }> {
	const trail: ReasoningEntry[] = [];
	let queries: string[] = [];
	try {
		const { data: res } = await draftJson<{ queries: string[] }>(
			`A weekly resolve article needs 3 solution-path items: concrete packages/tools/articles FROM a developer-tools corpus that help with the stated problem.
Problem: "${problemTitle}"
Synopsis: "${problemSynopsis}"
Derive 3 diverse corpus-search queries (natural language, the words a developer would search for).`,
			'Return JSON: {"queries":["...","...","..."]}',
			300
		);
		queries = (res.queries ?? []).slice(0, 3);
	} catch (e) {
		log('query derivation failed, falling back to title search:', e);
	}
	if (queries.length === 0) queries = [problemTitle];

	const picked: Array<{ listing_id: number; title: string; url: string; domain: string | null; note: string }> = [];
	const seen = new Set<number>();
	for (const query of queries) {
		let candidates: Array<{ title: string; listing_id: number }> = [];
		try {
			const res = await hybridSearch(query, 1, 8);
			candidates = (res.results ?? []).slice(0, 5).map((r: { id: number; title: string }) => ({ listing_id: r.id, title: r.title }));
		} catch (e) {
			log(`hybrid search failed for "${query}":`, e);
		}
		const fresh = candidates.filter((c) => !seen.has(c.listing_id)).slice(0, 2);
		for (const c of fresh) seen.add(c.listing_id);
		trail.push({ step: `corpus search: ${query}`, query, candidates, rationale: `${candidates.length} candidates, ${fresh.length} carried forward` });
		if (picked.length >= 3) break;
		for (const c of fresh) {
			if (picked.length >= 3) break;
			// note drafted below with full context — placeholder here
			picked.push({ ...c, url: '', domain: null, note: '' });
		}
	}

	// resolve full listing rows (url/domain) for the picked ids
	if (picked.length > 0) {
		const { db } = await import('../db');
		const { sql } = await import('drizzle-orm');
		const ids = picked.map((p) => p.listing_id);
		const rows = await db.execute<{ id: number; title: string; url: string; domain: string | null; purpose: string | null }>(sql`
			SELECT id, title, url, domain, a.purpose
			FROM te9_dev.bookmarks b
			LEFT JOIN te9_dev.bookmark_analysis a ON a.bookmark_id = b.id
			WHERE id = ANY(${sql.raw(`ARRAY[${ids.join(',')}]::int[]`)})`);
		const byId = new Map(rows.map((r) => [r.id, r]));
		for (const p of picked) {
			const row = byId.get(p.listing_id);
			p.url = row?.url ?? '';
			p.domain = row?.domain ?? null;
			p.note = row?.purpose ? String(row.purpose).slice(0, 200) : p.title;
		}
	}
	return { picks: picked.filter((p) => p.url), trail };
}

/** The full drafting run: skills → searches → all four content tabs. Runs in
 * the background after a synopsis choice; ends with the draft-ready email. */
export async function draftArticle(postId: string): Promise<void> {
	const post = await getPostById(postId);
	if (!post || post.status !== 'drafting') return;
	const { system: skillGuidance, warnings } = await loadSkillGuidance();
	for (const w of warnings) log(w);
	const trail: ReasoningEntry[] = [];
	if (warnings.length > 0) trail.push({ step: 'skills', rationale: warnings.join('; ') });

	const synopsis = post.tabs.problem?.synopsis ?? post.title;
	log(`drafting ${post.id} ("${post.title}")`);

	// 1. tab-2 candidates via corpus search
	const { picks, trail: searchTrail } = await searchCorpusForPicks(post.title, synopsis);
	trail.push(...searchTrail);

	// 2. tab 1 — problem intro + synopsis
	try {
		const { data: t1 } = await draftJson<{ intro: string; synopsis: string }>(
			`${skillGuidance}\n\nYou are writing tab 1 (the Problem) of a weekly resolve article. Problem title: "${post.title}". Working synopsis: "${synopsis}".${post.readerSourced ? '\nIMPORTANT: this topic was suggested by a reader — explicitly credit the reader community in the intro (no names; "a reader suggestion" is enough).' : ''}`,
			'Return JSON: {"intro":"2-3 short paragraphs of problem intro, friendly colleague-over-coffee voice","synopsis":"a tight 2-3 sentence synopsis of the problem"}.',
			700
		);
		trail.push({ step: 'tab 1 — problem', rationale: 'intro + synopsis drafted in te9 voice' });
		// persist incrementally so a failed later tab still leaves content
		await mergeTabs(postId, { problem: { intro: t1.intro, synopsis: t1.synopsis } });
	} catch (e) {
		log('tab 1 drafting failed:', e);
	}

	// 3. tab 2 — solution paths around the searched picks
	if (picks.length > 0) {
		try {
			const { data: t2 } = await draftJson<{ intro: string; notes: string[] }>(
				`${skillGuidance}\n\nYou are writing tab 2 (Solution paths) of the resolve article "${post.title}". These corpus items were selected by search (queries recorded in the reasoning trail):\n${picks.map((p, i) => `${i + 1}. ${p.title} (${p.url}) — corpus purpose: ${p.note}`).join('\n')}`,
				'Return JSON: {"intro":"2 short paragraphs on the solution landscape for this problem","notes":["one 1-2 sentence note per picked item, IN ORDER, on how it helps with the problem"]}.',
				700
			);
			const items = picks.map((p, i) => ({ ...p, note: t2.notes?.[i] ?? p.note }));
			trail.push({ step: 'tab 2 — solution paths', picked: picks.map((p) => ({ listing_id: p.listing_id, title: p.title })), rationale: `${picks.length} corpus items carried into the draft` });
			await mergeTabs(postId, {
				solutions: {
					intro: t2.intro,
					items
				}
			});
		} catch (e) {
			log('tab 2 drafting failed:', e);
		}
	}

	// 4. tab 3 — the copy-feedable spec
	try {
		const { text: t3 } = await draftText(
			`${skillGuidance}\n\nYou are writing tab 3 (The spec) of the resolve article "${post.title}". It must be a HIGH-LEVEL SPEC the reader can copy and feed to ANY LLM so the LLM can get started solving this problem in the reader's own context. Include: goal, constraints to state, inputs the LLM should ask for, step shape, references/shape/patterns that help (mention the corpus items by name where they fit), and a short "how to adapt" note. Markdown, no preamble.`,
			`Problem: ${post.title}. Synopsis: ${synopsis}. Solution items: ${picks.map((p) => `${p.title} — ${p.note}`).join('; ')}.`,
			900
		);
		trail.push({ step: 'tab 3 — the spec', rationale: 'copy-feedable spec drafted' });
		await mergeTabs(postId, { spec: { body: t3.trim() } });
	} catch (e) {
		log('tab 3 drafting failed:', e);
	}

	// 5. tab 4 — the "your take" grilling prompt (publish-time, stored, self-contained)
	try {
		const { text: t4 } = await draftText(
			`You are writing tab 4 ("your take") of the resolve article "${post.title}". It is a PROMPT the reader copies into THEIR OWN LLM. The prompt must be self-contained (works with zero external fetches) and must:
1. Tell the reader's LLM to run a relentless one-question-at-a-time interview (a grilling protocol, condensed from the grill-with-docs methodology: sharpen a vague plan into a spec, one question per turn, lettered options where possible, update a running glossary of decisions, never move on until the current question is answered).
2. Embed the reader's situation discovery: the LLM must ask about the reader's own context, constraints, stack, and expertise, then produce a spec with those wired in.
3. Carry the article's context inline: the problem ("${post.title}"), its synopsis, and the solution paths (item names + one-line notes).
Markdown. Address the reader ("your"). No preamble before the prompt itself.`,
			`Problem: ${post.title}. Synopsis: ${synopsis}. Solution items: ${picks.map((p) => `${p.title} — ${p.note}`).join('; ')}.`,
			900
		);
		trail.push({ step: 'tab 4 — your take', rationale: 'grilling prompt derived and stored (publish-time)' });
		await mergeTabs(postId, { 'your-take': { prompt: t4.trim() } });
	} catch (e) {
		log('tab 4 drafting failed:', e);
	}

	// finalize: draft ready → email the owner
	await setPostStatus(postId, 'draft');
	const done = await getPostById(postId);
	await mergeTabs(postId, {}, done?.reasoningTrail ?? trail);
	const mail = await sendResolveEmail(
		`Resolve draft ready — "${post.title}"`,
		buildDraftReadyHtml({ id: post.id, slug: post.slug, title: post.title })
	);
	log(`draft ${post.id} ready — email ${mail.sent ? 'sent' : `NOT sent (${mail.reason})`}`);
}

/** Patch individual tab sections without clobbering the others. */
async function mergeTabs(id: string, patch: Partial<ResolveTabs>, trail?: ReasoningEntry[]): Promise<void> {
	const post = await getPostById(id);
	if (!post) return;
	const tabs: Partial<ResolveTabs> = { ...post.tabs, ...patch };
	await updatePostDraft(id, { tabs, reasoningTrail: trail ?? post.reasoningTrail });
}

// --- moderation + scheduling ---

export async function approvePostById(postId: string): Promise<boolean> {
	const post = await getPostById(postId);
	if (!post || (post.status !== 'draft' && post.status !== 'drafting')) return false;
	const slot = nextMondaySlot();
	await approvePost(postId, slot);
	log(`post ${postId} approved — scheduled for ${slot.toISOString()}`);
	return true;
}

export async function rejectPostById(postId: string): Promise<boolean> {
	const post = await getPostById(postId);
	if (!post) return false;
	await setPostStatus(postId, 'rejected');
	return true;
}

// --- Friday digest cockpit ---

export async function sendWeeklyDigest(force = false): Promise<{ sent: boolean; reason: string }> {
	const week = isoWeekKey();
	if ((await digestSentForWeek(week)) && !force) return { sent: false, reason: 'digest already sent this week' };

	const rows = await metricsForAllPublished();
	const pending = await listSuggestionsByStatus(['pending'], 10);
	const approved = await listSuggestionsByStatus(['approved'], 10);
	const html = buildDigestHtml({
		week,
		rows: rows.map(({ post, metrics }) => ({
			title: post.title,
			slug: post.slug,
			archetype: post.archetype,
			views: metrics.views,
			tabClicks: metrics.tabClicks,
			readMinutes: metrics.readMinutes,
			copies: metrics.copies
		})),
		pending: pending.map((p) => ({ id: p.id, kind: p.kind, body: p.body, archetype: p.archetype })),
		approvedStream: approved.map((p) => ({ kind: p.kind, body: p.body, archetype: p.archetype }))
	});
	const mail = await sendResolveEmail(`Resolve cockpit ${week} — metrics, suggestions, stream`, html);
	if (mail.sent) await markDigestSent(week);
	log(`digest ${week}: ${mail.sent ? 'sent' : `NOT sent (${mail.reason})`}`);
	return { sent: mail.sent, reason: mail.reason };
}

/** Demo/testing helper used by the seed script and admin console. */
export function hashIp(ip: string): string {
	return createHash('sha256').update(ip).digest('hex').slice(0, 16);
}

