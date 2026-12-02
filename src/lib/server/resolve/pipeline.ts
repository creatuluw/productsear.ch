// Resolve pipeline — the weekly loop (spec docs/specs/resolve.md):
//   ballot (3 synopses) → owner picks in the email → selection funnel
//   (frame-first: case frame BEFORE search, so queries aim at the
//   requirements; recall with embeddings + full-text + rank fusion + rerank
//   + corpus-tag anchoring; LLM analysis of every candidate vs the frame;
//   validity gate ≥4 items fit >6/10) → owner reviews/edits the shortlist →
//   article drafted with the skills → draft-ready email → owner approves →
//   published on the Monday slot → Friday digest cockpit.
// Every stage is idempotent per ISO week / post state and safe to re-run.

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { db } from '../db';
import { draftJson, draftText } from '../feed/llm';
import { hybridSearch } from '../search';
import { ARCHETYPES } from '../../archetypes';
import { buildBallotHtml, buildDigestHtml, buildDraftReadyHtml, buildShortlistHtml, sendResolveEmail } from './emails';
import type { CandidatePick, CandidateSet, CaseFrame, ReasoningEntry, ResolveTabs, SynopsisOption } from './types';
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
	updateBallotSynopses,
	updatePostCandidates,
	updatePostDraft
} from './queries';

const log = (...args: unknown[]) => console.log('[resolve]', ...args);

/** Next Monday 06:00 Amsterdam (the publish slot), as a UTC Date. */
export function nextMondaySlot(from = new Date()): Date {
	// Amsterdam is UTC+1 (CET) / UTC+2 (CEST); 04:00 UTC is always ≥ 06:00 Amsterdam.
	const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate(), 4, 0, 0));
	const daysUntilMonday = (8 - d.getUTCDay()) % 7 || 7;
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

/** draftText with one retry — providers flap; a second attempt usually lands. */
async function draftTextRetry(system: string, user: string, maxTokens: number): Promise<string> {
	try {
		return (await draftText(system, user, maxTokens)).text;
	} catch (e) {
		log(`first attempt failed (${String(e).slice(0, 80)}) — retrying once`);
		return (await draftText(system, user, maxTokens)).text;
	}
}

// --- skills: Railway volume (SKILLS_DIR) or Railway variables (SKILL_*), never the repo ---

const SKILL_SOURCES: Array<{ rel: string; env: string; max: number; label: string }> = [
	{ rel: 'te9-writing/SKILL.md', env: 'SKILL_TE9_WRITING', max: 9000, label: 'te9-writing skill (voice + de-slop workflow)' },
	{ rel: 'te9-writing/my-writing-style.md', env: 'SKILL_TE9_STYLE', max: 16000, label: 'full writing style profile' },
	{ rel: 'te9-writing/references/anti-slop.md', env: 'SKILL_ANTISLOP', max: 8000, label: 'anti-slop guardrails' },
	{ rel: 'unslop/SKILL.md', env: 'SKILL_UNSLOP', max: 8000, label: 'unslop skill (AI-pattern removal)' }
];

async function loadSkillGuidance(): Promise<{ system: string; warnings: string[] }> {
	const dir = process.env.SKILLS_DIR;
	const warnings: string[] = [];
	const parts: string[] = [];
	const read = async (rel: string, env: string, max: number): Promise<string> => {
		if (dir) {
			try {
				const text = await readFile(join(dir, rel), 'utf8');
				return text.slice(0, max);
			} catch {
				warnings.push(`skill file missing on volume: ${rel}`);
			}
		}
		return process.env[env] ? process.env[env]!.slice(0, max) : '';
	};
	for (const src of SKILL_SOURCES) {
		const text = await read(src.rel, src.env, src.max);
		if (text) parts.push(`## ${src.label}\n${text}`);
		else warnings.push(`skill unavailable (no volume file, no ${src.env}): ${src.rel}`);
	}
	return {
		system:
			parts.join('\n\n') ||
			"Write clear, human, friendly prose. Short paragraphs. No AI tells (no \"delve\", \"it is worth noting\", \"not just X but Y\", no \"In today's fast-paced landscape\").",
		warnings
	};
}

// --- weekly ballot: 3 self-explanatory candidates, reader submissions
// expanded at build time (never shipped raw), corpus signals fill the rest ---

export async function ensureWeeklyBallot(force = false): Promise<{ ballotWeek: string; sent: boolean; reason: string }> {
	const week = isoWeekKey();
	const existing = await getBallotForWeek(week);
	if (existing && !force) return { ballotWeek: week, sent: false, reason: 'ballot already exists for this week' };

	const readers = await listApprovedSuggestionsForBallot();
	const pastTitles = await listPastPostTitles();
	const gapArchetypes = ARCHETYPES.filter((a) => !readers.some((r) => r.archetype === a.slug))
		.slice(0, 8)
		.map((a) => `${a.slug} (${a.name})`);
	const readerBrief = readers.slice(0, 3).length
		? readers
				.slice(0, 3)
				.map((s) => `- suggestion_id: ${s.id} · kind: ${s.kind} · archetype: ${s.archetype ?? '—'} · submission: "${s.body}"`)
				.join('\n')
		: '(none this week)';

	// ONE call builds the whole ballot: reader submissions are expanded into
	// proper problem statements (never shipped raw), corpus signals fill the
	// rest, exactly 3 candidates, each self-explanatory on its own.
	let synopses: SynopsisOption[] = [];
	try {
		const { data: res } = await draftJson<{
			candidates: Array<{ title: string; synopsis: string; excerpt: string; archetype: string; source: 'reader' | 'corpus'; suggestion_id?: string }>;
		}>(
			`Build this week's ballot for a weekly "resolve" publication: ONE real problem per article (problem intro, corpus-backed solution paths, a copy-paste spec, a grilling prompt).
Return EXACTLY 3 candidates.
Reader submissions — use their topic and EXPAND them into proper problem statements (never copy the raw submission as the title; keep source "reader" and their suggestion_id):
${readerBrief}
Fill the remaining slots with corpus-signal problems (archetype coverage gaps: ${gapArchetypes.join(', ')}) — set source "corpus", no suggestion_id.
Do NOT repeat these past articles: ${pastTitles.join(' | ') || '(none)'}.
Every candidate must be self-explanatory on its own:
- title: one vivid sentence stating the problem
- synopsis: 2 sentences — the situation, then why it is broadly relatable
- excerpt: 1 short sentence — the sharpest, most concrete detail that makes the choice easy
- archetype: one of the slugs listed above`,
			`Return JSON: {"candidates":[{"title":"...","synopsis":"...","excerpt":"...","archetype":"...","source":"reader","suggestion_id":"..."},{"title":"...","synopsis":"...","excerpt":"...","archetype":"...","source":"corpus"}]} — exactly 3.`,
			900
		);
		const readerById = new Map(readers.map((r) => [r.id, r]));
		synopses = (res.candidates ?? [])
			.slice(0, 3)
			.map((c, i) => {
				const isReader = c.source === 'reader' && c.suggestion_id ? readerById.has(c.suggestion_id) : false;
				return {
					key: String.fromCharCode(97 + i),
					title: c.title,
					synopsis: c.synopsis,
					excerpt: c.excerpt,
					archetype: ARCHETYPES.some((a) => a.slug === c.archetype) ? c.archetype : 'utility-other',
					source: (isReader ? 'reader' : 'corpus') as 'reader' | 'corpus',
					suggestion_id: isReader ? c.suggestion_id : undefined
				};
			});
	} catch (e) {
		log('ballot LLM build failed — raw reader fallback:', e);
		synopses = readers.slice(0, 3).map((s, i) => ({
			key: String.fromCharCode(97 + i),
			title: s.body.length > 90 ? `${s.body.slice(0, 87)}...` : s.body,
			synopsis: `Reader suggestion (${s.kind === 'solution' ? 'a solution idea' : 'a future problem'}): ${s.body}`,
			excerpt: '',
			archetype: s.archetype ?? 'utility-other',
			source: 'reader' as const,
			suggestion_id: s.id
		}));
	}

	if (synopses.length === 0) return { ballotWeek: week, sent: false, reason: 'no candidates could be generated' };

	const ballot = existing && force ? await updateBallotSynopses(existing.id, synopses) : await insertBallot(week, synopses);

	const mail = await sendResolveEmail(`Resolve ballot ${week} — pick this week's problem`, buildBallotHtml(ballot));
	log(`ballot ${week}: ${synopses.length} synopses (${synopses.filter((s) => s.source === 'reader').length} reader, ${synopses.filter((s) => s.source === 'corpus').length} corpus), email ${mail.sent ? 'sent' : `NOT sent — ${mail.reason}`}`);
	return { ballotWeek: week, sent: mail.sent, reason: mail.reason };
}

/** Owner clicked a synopsis in the ballot email. Creates the post and kicks
 * off the selection stage in the background. Token-verified upstream. */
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

	// selection stage: search + case frame + candidate analysis run in the
	// background — the owner then reviews the shortlist before drafting
	await setPostStatus(post.id, 'shortlisting');
	void runSelection(post.id).catch((e) => log(`background selection failed for ${post.id}:`, e));
	return { postId: post.id, reason: 'selection started — shortlist email coming' };
}

// --- tab-2 candidate selection: an integral pipeline stage. The case frame
// is derived FIRST so the corpus queries aim at the requirements; recall
// merges hybrid-search hits WITH their ranking signals AND the corpus tags;
// corpus tags aligned with the frame pull extra candidates (tag anchoring);
// the LLM then analyzes every candidate against the frame. Validity rule:
// the article needs ≥ 4 picked items with fit > 6/10 (the owner's bar).

interface PoolCandidate {
	listing_id: number;
	title: string;
	url: string;
	domain: string | null;
	purpose: string | null;
	snippet: string | null;
	/** raw tags JSON string from the corpus item (e.g. ["data analytics"]) */
	tags: string | null;
	/** best reciprocal-rank-fusion score across the derived queries */
	rrf: number;
	/** best cross-encoder relevance score (0–1), null when rerank skipped it */
	rerankScore: number | null;
	/** best embedding distance (lower = closer to a query) */
	vecDistance: number | null;
	/** how many of the derived queries surfaced this item — agreement signal */
	queryHits: number;
	/** how many frame-keyword corpus tags this item carries */
	tagMatches: number;
}

interface PickResult {
	listing_id: number;
	title: string;
	url: string;
	domain: string | null;
	note: string;
}

/** Parse a bookmarks.tags JSON string into normalized lowercase tags. */
function parseItemTags(raw: string | null | undefined): string[] {
	if (!raw) return [];
	try {
		const arr = JSON.parse(raw) as unknown;
		return Array.isArray(arr) ? arr.map((t) => String(t).trim().toLowerCase()).filter(Boolean) : [];
	} catch {
		return [];
	}
}

/** Search through the PUBLIC API (the exact ranking users get). Falls back
 * to in-process hybridSearch when the API is unreachable. */
async function apiSearch(query: string): Promise<Array<{ id: number; title: string; url: string; domain: string | null; purpose: string | null; snippet: string; tags: string | null; rrf: number; rerankScore: number | null; vecDistance: number | null }>> {
	const origin = process.env.RESOLVE_SEARCH_ORIGIN || 'https://productsear.ch';
	const res = await fetch(`${origin}/api/search?q=${encodeURIComponent(query)}`, {
		headers: { Accept: 'application/json' },
		signal: AbortSignal.timeout(60_000)
	});
	if (!res.ok) throw new Error(`search API HTTP ${res.status}`);
	const data = (await res.json()) as { results?: Array<Record<string, unknown>> };
	return (data.results ?? []).map((r) => ({
		id: Number(r.id),
		title: String(r.title ?? ''),
		url: String(r.url ?? ''),
		domain: (r.domain as string | null) ?? null,
		purpose: (r.purpose as string | null) ?? null,
		snippet: String(r.snippet ?? ''),
		tags: (r.tags as string | null) ?? null,
		rrf: Number(r.rrf ?? 0),
		rerankScore: r.rerankScore === null || r.rerankScore === undefined ? null : Number(r.rerankScore),
		vecDistance: r.vecDistance === null || r.vecDistance === undefined ? null : Number(r.vecDistance)
	}));
}

/** Extract meaningful keywords from the case frame (requirements + goal). */
function frameKeywords(frame: CaseFrame): string[] {
	const text = [frame.goal, ...frame.requirements].join(' ').toLowerCase();
	const stop = new Set(['that', 'this', 'with', 'without', 'their', 'them', 'from', 'into', 'must', 'have', 'been', 'were', 'they', 'will', 'should', 'would', 'could', 'reader', 'week', 'weekly', 'every', 'about', 'after', 'before', 'under', 'over', 'than', 'then', 'also', 'very', 'more', 'most', 'less', 'least', 'each', 'which', 'where', 'while', 'when', 'what', 'your', 'yours', 'ours']);
	const words = text.match(/[a-z][a-z+.#-]{3,}/g) ?? [];
	return [...new Set(words.filter((w) => !stop.has(w)))];
}

/** Stage 1 — recall. Derive queries from the problem AND the case-frame
 * requirements (so the searches aim at what a solution must actually do), run
 * hybrid search per query, harvest corpus tags aligned with the frame for
 * tag-anchored second-round queries, and merge the hits into one scored
 * candidate pool. Every ranking signal is kept: the analysis stage reads
 * them as evidence, not as the decision. expand=true widens the net for the
 * second validity attempt. */
export async function searchCorpusPool(
	problemTitle: string,
	problemSynopsis: string,
	frame?: CaseFrame,
	expand = false
): Promise<{ pool: PoolCandidate[]; trail: ReasoningEntry[]; queryCount: number }> {
	const trail: ReasoningEntry[] = [];
	const queryCount = expand ? 6 : 4;
	const pageSize = expand ? 12 : 8;
	const floor = expand ? 0.15 : 0.2;
	let queries: string[] = [];
	const frameHint = frame
		? `The solution candidates must satisfy these requirements — aim the queries at exactly what a solution would need to do: ${frame.requirements.join('; ')}. Goal: ${frame.goal}.`
		: '';
	try {
		// plain-text derivation: JSON mode has been flaky on the providers —
		// one query per line parses tolerantly
		const text = await draftTextRetry(
			`A weekly resolve article needs solution-path items from a developer-tools corpus.
Problem: "${problemTitle}"
Synopsis: "${problemSynopsis}"
${frameHint}
Write ${queryCount} diverse corpus-search queries (natural language, developer wording, different solution angles). The queries must look for CONCRETE TOOLING that SOLVES the problem — reporting tools, BI platforms, dashboard builders, data pipelines, automation — whatever the requirements demand. NEVER write queries about managing people, deadlines, communication, or process — only about technology that solves the need. One query per line, no numbering, no commentary.`,
			`${queryCount} queries, one per line:`,
			320
		);
		queries = text
			.split('\n')
			.map((l) => l.replace(/^[\s\d.*\-)]+/, '').trim())
			.filter((l) => l.length >= 8 && l.length <= 120)
			.slice(0, queryCount);
	} catch (e) {
		log('query derivation failed:', e);
	}
	if (queries.length === 0) {
		// keyword fallback: distinctive words from the problem + the plain title
		const words = problemTitle.split(/\s+/).filter((w) => w.length > 4);
		queries = [problemTitle, words.slice(0, 4).join(' '), words.slice(-3).join(' ')].filter((q) => q.length >= 8);
	}
	if (queries.length < 2) queries.push(`${problemTitle} tools`);

	const keywords = frame ? frameKeywords(frame) : [];
	const byId = new Map<number, PoolCandidate>();
	const searchAndMerge = async (query: string): Promise<number> => {
		let hits: Array<{ id: number; title: string; url: string; domain: string | null; purpose: string | null; snippet: string; tags: string | null; rrf: number; rerankScore: number | null; vecDistance: number | null }> = [];
		try {
			const results = await apiSearch(query).catch(() => hybridSearch(query, 1, pageSize, floor).then((r) => r.results ?? []));
			hits = results.map((r) => ({
				id: r.id,
				title: r.title,
				url: r.url,
				domain: r.domain,
				purpose: r.purpose,
				snippet: r.snippet,
				tags: r.tags,
				rrf: r.rrf,
				rerankScore: r.rerankScore,
				vecDistance: r.vecDistance
			}));
		} catch (e) {
			log(`search failed for "${query}":`, e);
			return 0;
		}
		for (const h of hits) {
			const existing = byId.get(h.id);
			if (existing) {
				existing.queryHits += 1;
				existing.rrf = Math.max(existing.rrf, h.rrf);
				if (h.rerankScore !== null) existing.rerankScore = Math.max(existing.rerankScore ?? -1, h.rerankScore);
				if (h.vecDistance !== null) existing.vecDistance = Math.min(existing.vecDistance ?? 2, h.vecDistance);
			} else {
				byId.set(h.id, {
					listing_id: h.id,
					title: h.title,
					url: h.url,
					domain: h.domain,
					purpose: h.purpose,
					snippet: h.snippet?.slice(0, 220) ?? null,
					tags: h.tags,
					rrf: h.rrf,
					rerankScore: h.rerankScore,
					vecDistance: h.vecDistance,
					queryHits: 1,
					tagMatches: 0
				});
			}
		}
		if (hits.length > 0) {
			trail.push({
				step: `corpus search: ${query}`,
				query,
				candidates: hits.slice(0, 5).map((h) => ({ listing_id: h.id, title: h.title })),
				rationale: `${hits.length} ranked hits`
			});
		}
		return hits.length;
	};

	for (const query of queries) {
		let n = await searchAndMerge(query);
		// the lexical half of search breaks on sentence-shaped queries - shorten
		// and retry once when a query lands zero hits
		if (n === 0) {
			const short = query.replace(/['"]/g, '').split(/\s+/).slice(0, 4).join(' ');
			if (short.length >= 8 && short !== query) {
				n = await searchAndMerge(short);
				if (n > 0) log(`0 hits for the full query - shortened to "${short}" (${n} hits)`);
			}
		}
	}

	// tag anchoring: corpus tags aligned with the frame keywords pull extra
	// candidates that pure text search may have missed
	if (frame) {
		const keywords = frameKeywords(frame);
		const tagFreq = new Map<string, number>();
		for (const c of byId.values()) {
			for (const t of parseItemTags(c.tags)) {
				tagFreq.set(t, (tagFreq.get(t) ?? 0) + 1);
			}
		}
		const anchorTags = [...tagFreq.entries()]
			.filter(([t]) => keywords.some((k) => t.includes(k) || k.includes(t)))
			.sort((a, b) => b[1] - a[1])
			.slice(0, 2)
			.map(([t]) => t);
		for (const tag of anchorTags) {
			const tagQuery = `${tag} tools`;
			try {
				const tagHits = await apiSearch(tagQuery).catch(() =>
					hybridSearch(tagQuery, 1, 8, floor).then((r) => r.results ?? [])
				);
				const hits = tagHits.map((r) => ({
					id: r.id,
					title: r.title,
					url: r.url,
					domain: r.domain,
					purpose: r.purpose,
					snippet: r.snippet,
					tags: r.tags,
					rrf: r.rrf,
					rerankScore: r.rerankScore,
					vecDistance: r.vecDistance
				}));
				for (const h of hits) {
					const existing = byId.get(h.id);
					if (existing) {
						existing.queryHits += 1;
						existing.rrf = Math.max(existing.rrf, h.rrf);
					} else {
						byId.set(h.id, {
							listing_id: h.id,
							title: h.title,
							url: h.url,
							domain: h.domain,
							purpose: h.purpose,
							snippet: h.snippet?.slice(0, 220) ?? null,
							tags: h.tags,
							rrf: h.rrf,
							rerankScore: h.rerankScore,
							vecDistance: h.vecDistance,
							queryHits: 1,
							tagMatches: parseItemTags(h.tags).some((t) => t.includes(tag) || tag.includes(t)) ? 1 : 0
						});
					}
				}
				trail.push({
					step: `tag-anchored search: ${tag}`,
					query: tagQuery,
					candidates: hits.slice(0, 5).map((h) => ({ listing_id: h.id, title: h.title })),
					rationale: 'corpus tag aligned with the case frame'
				});
			} catch (e) {
				log(`tag-anchored search failed for "${tag}":`, e);
			}
		}
	}

	const pool = [...byId.values()]
		.map((c) => ({
			...c,
			// tag-match boost: items carrying frame-aligned corpus tags rank above
			// equally-ranked items without them
			tagMatches: parseItemTags(c.tags).filter((t) => keywords.some((k) => t.includes(k) || k.includes(t))).length
		}))
		.sort(
			(a, b) =>
				(b.rerankScore ?? -1) - (a.rerankScore ?? -1) ||
				b.tagMatches - a.tagMatches ||
				b.queryHits - a.queryHits ||
				b.rrf - a.rrf
		)
		.slice(0, expand ? 25 : 15);
	return { pool, trail, queryCount: queries.length };
}

/** Stage 2 — case frame. Before any candidate is judged, state what "solving
 * this problem" even means: the goal, the acceptance criteria, and the hard
 * requirements. Reused by the analysis AND the spec + prompt tabs. */
export async function deriveCaseFrame(problemTitle: string, problemSynopsis: string): Promise<{ frame: CaseFrame; trail: ReasoningEntry[] }> {
	let frame: CaseFrame = {
		goal: `Give the reader a working path to: ${problemTitle}`,
		acceptance_criteria: [
			'The reader ends up with something concrete they could use this week',
			'Every recommended item is reachable and genuinely relevant to the problem'
		],
		requirements: ['Works without exotic paid tooling unless unavoidable', 'Fits a time-starved, solo-operator situation']
	};
	const trail: ReasoningEntry[] = [];
	try {
		const { data: res } = await draftJson<CaseFrame>(
			`A weekly resolve article covers ONE real problem. Before we pick solution candidates from a corpus, state the case frame:
Problem: "${problemTitle}"
Synopsis: "${problemSynopsis}"
goal — one sentence: what would "solved" look like for the reader.
acceptance_criteria — 3-4 checkable statements a solution must satisfy to count as solving it.
requirements — 2-4 hard constraints most readers of this problem would have (time, cost, skill, existing stack).`,
			'Return JSON: {"goal":"...","acceptance_criteria":["..."],"requirements":["..."]}',
			500
		);
		if (res.goal) {
			const clean = (v: string) => v.trim().replace(/\s+(yes|no)[.\s]*$/i, '');
			frame = {
				goal: clean(res.goal),
				acceptance_criteria: res.acceptance_criteria?.slice(0, 5).map(clean) ?? frame.acceptance_criteria,
				requirements: res.requirements?.slice(0, 5).map(clean) ?? frame.requirements
			};
		}
	} catch (e) {
		log('case-frame derivation failed, using defaults:', e);
	}
	trail.push({
		step: 'case frame — goal, acceptance criteria, requirements',
		goal: frame.goal,
		criteria: [...frame.acceptance_criteria, ...frame.requirements],
		rationale: 'every candidate is judged against this frame'
	});
	return { frame, trail };
}

/** LLMs use wildly different verdict vocabularies across runs ('rejected',
 * 'top pick', 'backup', 'discard', ...) — normalize into our three buckets. */
const bucketOf = (verdict: string): 'picked' | 'alternate' | 'dropped' => {
	const w = verdict.toLowerCase();
	if (/(pick|select|chose|chosen|shortlist|recommend)/.test(w)) return 'picked';
	if (/(alternat|backup|reserve|runner|swap|second)/.test(w)) return 'alternate';
	return 'dropped';
};

/** Stage 3 — analysis. The LLM reads the WHOLE pool with its ranking signals
 * AND each candidate's corpus tags, and judges every candidate against the
 * case frame. Validity rule: the article needs ≥ 4 picked items with
 * fit > 6/10 (the owner's bar). It also chooses the article's collection
 * tags — grounded in the corpus items' own tag vocabulary. */
async function analyzeCandidates(
	pool: PoolCandidate[],
	frame: CaseFrame,
	problemTitle: string,
	queryCount: number
): Promise<{ picked: CandidatePick[]; alternates: CandidatePick[]; articleTags: string[]; trail: ReasoningEntry[]; summary: string }> {
	const candidateTable = pool
		.map(
			(c, i) =>
				`${i + 1}. id=${c.listing_id} — "${c.title}" (${c.domain ?? 'unknown source'})
   purpose: ${c.purpose ?? '—'}
   tags: ${parseItemTags(c.tags).join(', ') || '—'}
   ranking: rerank=${c.rerankScore?.toFixed(3) ?? 'n/a'} · rrf=${c.rrf.toFixed(4)} · matched ${c.queryHits}/${queryCount} queries`
		)
		.join('\n');

	// tag vocabulary: the tags the pool's corpus items actually carry
	const tagVocab = new Map<string, number>();
	for (const c of pool) {
		for (const t of parseItemTags(c.tags)) tagVocab.set(t, (tagVocab.get(t) ?? 0) + 1);
	}
	const tagVocabList =
		[...tagVocab.entries()]
			.sort((a, b) => b[1] - a[1])
			.slice(0, 30)
			.map(([t, n]) => `- ${t} (${n} item${n === 1 ? '' : 's'})`)
			.join('\n') || '(none)';

	const byId = new Map(pool.map((c) => [c.listing_id, c]));
	/** LLMs sometimes echo the pool POSITION instead of the listing id — accept both. */
	const resolveCandidate = (id: number): PoolCandidate | null => {
		if (byId.has(id)) return byId.get(id) ?? null;
		if (Number.isInteger(id) && id >= 1 && id <= pool.length) return pool[id - 1] ?? null;
		return null;
	};
	/** normalize verdict words into the three buckets */
	const bucketOf = (verdict: string): 'picked' | 'alternate' | 'dropped' => {
		const w = verdict.toLowerCase();
		if (/(pick|select|chose|chosen|shortlist|recommend)/.test(w)) return 'picked';
		if (/(alternat|backup|reserve|runner|swap|second)/.test(w)) return 'alternate';
		return 'dropped';
	};

	const frameBlock = `CASE FRAME — the bar every candidate must clear:
GOAL: ${frame.goal}
ACCEPTANCE CRITERIA:
${frame.acceptance_criteria.map((c) => `- ${c}`).join('\n')}
REQUIREMENTS:
${frame.requirements.map((r) => `- ${r}`).join('\n')}`;
	const rulesBlock = `The ranking numbers tell you how well each item matched the derived search queries — they are EVIDENCE, not the decision. Judge EVERY candidate against the case frame:
- fit: 0-10, how well it helps the reader reach the goal within the criteria and requirements.
- verdict "picked": the 4 strongest candidates — the article REQUIRES at least 4 solutions with fit above 6/10 to be valid. Never pad a weak pool: if fewer than 4 candidates truly clear the bar, return only those that do and say so in overall.
- verdict "alternate": genuinely relevant but not top picks (up to 10 best of the rest, fit at least 3) — the owner may swap them in.
- verdict "dropped": fails the frame (off-topic, essay with no usable artifact, redundant, wrong audience, ...) — say why.
- ids: copy the candidate ids EXACTLY as shown after id= — they are large integers, not positions.
- reason: ONE sentence, max 120 characters.
- notes: for each "picked" id, a 1-2 sentence note for the article's Solution paths tab, written for the reader and tied to the goal.
- tags: choose 4-8 COLLECTION TAGS for the article, ONLY from the vocabulary below (the tags its corpus items actually carry) — they become the linked collection between the article and the corpus items.`;
	const briefFor = (candidates: PoolCandidate[]) => `You are the selection analyst for a resolve article: "${problemTitle}".
${frameBlock}

Below is the candidate pool from corpus search (hybrid: embeddings + full-text + rank fusion + cross-encoder rerank).
${rulesBlock}

TAG VOCABULARY (tag — item count):
${tagVocabList}

CANDIDATE POOL:
${candidates.map(
		(c, i) =>
			`${i + 1}. id=${c.listing_id} — "${c.title}" (${c.domain ?? 'unknown source'})
   purpose: ${c.purpose ?? '—'}
   tags: ${parseItemTags(c.tags).join(', ') || '—'}
   ranking: rerank=${c.rerankScore?.toFixed(3) ?? 'n/a'} · rrf=${c.rrf.toFixed(4)} · matched ${c.queryHits}/${queryCount} queries`
		)
		.join('\n')}`;

	const verdicts: Array<{ id: number; verdict: 'picked' | 'alternate' | 'dropped'; fit: number; reason: string }> = [];
	let picked: CandidatePick[] = [];
	let alternates: CandidatePick[] = [];
	const trail: ReasoningEntry[] = [];
	let articleTags: string[] = [];
	let summary = 'analysis unavailable — falling back to ranking order';
	const noteById = new Map<number, string>();

	// attempt 1 — JSON mode, full pool (wrapped for reuse at the top-8 rung)
	const jsonPass = async (candidates: PoolCandidate[]): Promise<boolean> => {
		try {
			const { data: res } = await draftJson<{
				analysis: Array<{ id: number; verdict: 'picked' | 'alternate' | 'dropped'; fit: number; reason: string }>;
				overall: string;
				notes: Array<{ id: number; note: string }>;
				tags: string[];
			}>(
				briefFor(candidates),
				'Return JSON: {"analysis":[{"id":123,"verdict":"picked","fit":8,"reason":"..."}],"overall":"2 sentences on the pool as a whole","notes":[{"id":123,"note":"..."}],"tags":["...","..."]} — EVERY pool id must appear exactly once in analysis; tags = 4-8 collection tags from the vocabulary only.',
				1800
			);
			if (Array.isArray(res.analysis) && res.analysis.length > 0) {
				verdicts.push(...res.analysis);
				for (const n of Array.isArray(res.notes) ? res.notes : []) noteById.set(n.id, n.note);
				if (Array.isArray(res.tags)) articleTags = res.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 8);
				summary = res.overall ?? summary;
				return true;
			}
			return false;
		} catch (e) {
			log('analysis JSON pass failed:', e);
			return false;
		}
	};

	try {
		await jsonPass(pool);
	} catch (e) {
		log('analysis JSON (full pool) crashed:', e);
	}

	// attempt 2 — JSON mode, top-8 by rerank: shorter output defeats truncation
	if (verdicts.length === 0) {
		try {
			await jsonPass([...pool].sort((a, b) => (b.rerankScore ?? -1) - (a.rerankScore ?? -1)).slice(0, 8));
		} catch (e) {
			log('analysis JSON (top-8) failed:', e);
		}
	}

	// attempt 3 — plain text: "id | verdict | fit | reason"
	if (verdicts.length === 0) {
		try {
			const { text } = await draftText(
				`${briefFor(pool.slice(0, 10))}

OUTPUT FORMAT (strict, one line per candidate, no other text):
id | picked | fit | reason
id | alternate | fit | reason
id | dropped | fit | reason
Every pool id must appear exactly once.`,
				'Analyze:',
				1600
			);
			const seenIds = new Set<number>();
			for (const line of text.split('\n')) {
				// tolerant: the verdict line may carry markdown, headers, extra pipes
				const m = line.match(/(?:^|[\s*#>-])(\d{1,7})\s*[|:]\s*(picked?|alternate?|dropped?|rejected)\s*[|:]\s*(\d{1,2})\s*[|:]\s*(.+)/i);
				if (!m) continue;
				const id = Number(m[1]);
				if (seenIds.has(id)) continue;
				seenIds.add(id);
				verdicts.push({ id, verdict: bucketOf(m[2]), fit: Number(m[3]), reason: m[4].trim().slice(0, 240) });
			}
			if (verdicts.length > 0) summary = `plain-text analysis: ${verdicts.length} candidates judged`;
		} catch (e) {
			log('plain-text analysis failed:', e);
		}
	}

	// attempt 3 — ranking order (both analysis passes came up empty)
	if (verdicts.length === 0) {
		log('no verdicts from either analysis pass — falling back to ranking order');
		verdicts.push(
			...pool.map((c, i) => ({
				id: c.listing_id,
				verdict: (i < 3 ? 'picked' : i < 13 ? 'alternate' : 'dropped') as 'picked' | 'alternate' | 'dropped',
				fit: Math.max(1, 8 - i),
				reason: 'fallback: ordered by search ranking (analysis unavailable)'
			}))
		);
		summary = 'ranking-order fallback — analysis unavailable; review picks carefully';
	}

	// map verdicts → candidates (ordinal tolerance), bucket-normalized
	const toPick = (v: { id: number; fit: number; reason: string }, noteOverride?: string): CandidatePick | null => {
		const c = resolveCandidate(v.id);
		if (!c) return null;
		return {
			listing_id: c.listing_id,
			title: c.title,
			url: c.url,
			domain: c.domain,
			note: noteById.get(v.id) ?? c.purpose?.slice(0, 200) ?? c.title,
			fit: Math.round(v.fit),
			reason: v.reason?.slice(0, 400) ?? ''
		};
	};
	picked = verdicts
		.filter((v) => bucketOf(v.verdict) === 'picked')
		.sort((a, b) => b.fit - a.fit)
		.slice(0, 6)
		.map((v) => toPick(v, noteById.get(v.id)))
		.filter((x): x is CandidatePick => x !== null);
	alternates = verdicts
		.filter((v) => bucketOf(v.verdict) === 'alternate')
		.sort((a, b) => b.fit - a.fit)
		.slice(0, 10)
		.map((v) => toPick(v))
		.filter((x): x is CandidatePick => x !== null);

	// never ship an empty shortlist when the pool has candidates
	if (picked.length === 0 && pool.length > 0) {
		picked = pool
			.slice(0, Math.min(3, pool.length))
			.map((c) => ({ listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: 5, reason: 'fallback: top-ranked by search' }));
	}

	trail.push({
		step: `candidate analysis — ${verdicts.length} judged, ${picked.length} picked, ${alternates.length} alternates`,
		goal: frame.goal,
		criteria: [...frame.acceptance_criteria, ...frame.requirements],
		verdicts: verdicts.slice(0, 15).map((v) => ({
			listing_id: v.id,
			title: resolveCandidate(v.id)?.title ?? `#${v.id}`,
			verdict: v.verdict,
			fit: v.fit,
			reason: v.reason?.slice(0, 240) ?? ''
		})),
		rationale: summary
	});
	// collection tags: ground in the pool item vocabulary, then the corpus's
	// most-used tags overall - never invented
	const vocabFreq = new Map<string, number>();
	for (const c of pool) {
		for (const t of parseItemTags(c.tags)) vocabFreq.set(t, (vocabFreq.get(t) ?? 0) + 1);
	}
	if (articleTags.length < 4) {
		for (const [t] of [...vocabFreq.entries()].sort((a, b) => b[1] - a[1])) {
			if (articleTags.length >= 4) break;
			if (!articleTags.includes(t)) articleTags.push(t);
		}
	}
	if (articleTags.length < 4) {
		const corpusTags = await db.execute<{ tags: string | null }>(sql`
			SELECT tags FROM te9_dev.bookmarks WHERE tags IS NOT NULL AND tags <> '' LIMIT 400`);
		const freq = new Map<string, number>();
		for (const r of corpusTags) {
			for (const t of parseItemTags(r.tags)) freq.set(t, (freq.get(t) ?? 0) + 1);
		}
		for (const [t] of [...freq.entries()].sort((a, b) => b[1] - a[1])) {
			if (articleTags.length >= 6) break;
			if (!articleTags.includes(t)) articleTags.push(t);
		}
	}
	articleTags = [...new Set(articleTags)].slice(0, 8);
	return { picked, alternates, articleTags, trail, summary };
}

/** The full selection funnel: frame first (queries aim at the requirements),
 * then recall with tag anchoring, then analysis, then the validity gate with
 * one expansion round. */
export async function selectSolutionPaths(problemTitle: string, problemSynopsis: string): Promise<SelectionResult> {
	const { frame, trail: frameTrail } = await deriveCaseFrame(problemTitle, problemSynopsis);
	const first = await searchCorpusPool(problemTitle, problemSynopsis, frame, false);
	const firstRes = await analyzeCandidates(first.pool, frame, problemTitle, first.queryCount);
	let res = firstRes;
	let picked: CandidatePick[] = [];
	let alternates: CandidatePick[] = [];
	const trail: ReasoningEntry[] = [...frameTrail, ...res.trail];

	const highFitCount = res.picked.filter((p) => p.fit > 6).length;
	let valid = highFitCount >= 4;
	if (!valid) {
		// validity expansion: wider recall re-anchored on the frame requirements
		log(`validity gate failed (${highFitCount}/4 high-fit picks) — expanding recall`);
		const expanded = await searchCorpusPool(problemTitle, problemSynopsis, frame, true);
		const merged = [...expanded.pool];
		const seen = new Set(merged.map((m) => m.listing_id));
		for (const c of first.pool) if (!seen.has(c.listing_id)) merged.push(c);
		res = await analyzeCandidates(merged, frame, problemTitle, expanded.queryCount);
		trail.push(...expanded.trail, ...res.trail);
	}

	// verdict union across passes: a candidate clearing the bar in EITHER pass
	// counts — per-run LLM judgment variance must not flip the validity gate
	const unionPicked = new Map<number, CandidatePick>();
	for (const p of [...res.picked, ...firstRes.picked]) {
		const cur = unionPicked.get(p.listing_id);
		if (!cur || p.fit > cur.fit) unionPicked.set(p.listing_id, p);
	}
	const unionAlternates = new Map<number, CandidatePick>();
	for (const a of [...res.alternates, ...firstRes.alternates]) {
		if (unionPicked.has(a.listing_id)) continue;
		const cur = unionAlternates.get(a.listing_id);
		if (!cur || a.fit > cur.fit) unionAlternates.set(a.listing_id, a);
	}

	picked = [...unionPicked.values()].sort((a, b) => b.fit - a.fit).slice(0, 6);
	alternates = [...unionAlternates.values()].sort((a, b) => b.fit - a.fit).slice(0, 10 - picked.length);

	const highFitFinal = picked.filter((p) => p.fit > 6).length;
	valid = highFitFinal >= 4;
	const articleTagsUnion = [...new Set([...res.articleTags, ...firstRes.articleTags])].slice(0, 8);
	trail.push({
		step: 'validity gate — ≥4 corpus items with fit > 6/10',
		goal: frame.goal,
		criteria: [...frame.acceptance_criteria, ...frame.requirements],
		rationale: `${highFitFinal} items above 6/10 (need ≥ 4) — valid: ${valid}`
	});
	return {
		picked,
		alternates,
		frame,
		summary: res.summary,
		trail,
		valid,
		articleTags: articleTagsUnion
	};
}

interface SelectionResult {
	picked: CandidatePick[];
	alternates: CandidatePick[];
	frame: CaseFrame;
	summary: string;
	trail: ReasoningEntry[];
	valid: boolean;
	articleTags: string[];
}

/** Selection stage — runs right after a synopsis choice. Stores the case
 * frame, the validity gate, the analyst's picks, the ranked alternates AND
 * the article's collection tags on the post, and moves it to 'shortlist' for
 * owner review. */
export async function runSelection(postId: string): Promise<boolean> {
	const post = await getPostById(postId);
	if (!post || post.status !== 'shortlisting') return false;
	const synopsis = post.tabs.problem?.synopsis ?? post.title;
	log(`selecting candidates for ${postId} ("${post.title}")`);
	const { picked, alternates, frame, summary, trail, valid, articleTags } = await selectSolutionPaths(post.title, synopsis);
	const candidates: CandidateSet = { frame, summary, picked, alternates, valid, articleTags };
	await updatePostCandidates(postId, candidates, trail, articleTags);
	await setPostStatus(postId, 'shortlist');
	const mail = await sendResolveEmail(
		valid
			? `Resolve shortlist ready — "${post.title}"`
			: `Resolve shortlist INVALID — "${post.title}" needs better corpus coverage`,
		buildShortlistHtml({
			id: post.id,
			title: post.title,
			pickedCount: picked.length,
			alternateCount: alternates.length,
			frame,
			summary: `${summary}${valid ? '' : ' — VALIDITY GATE FAILED: fewer than 4 items above 6/10'}`,
			valid
		})
	);
	log(`shortlist ${postId}: valid=${valid}, ${picked.length} picks + ${alternates.length} alternates — email ${mail.sent ? 'sent' : `NOT sent (${mail.reason})`}`);
	return true;
}

/** The drafting run — consumes the OWNER-CONFIRMED picks from the shortlist
 * stage (never re-selects; refuses invalid selections). Runs in the
 * background after "write the article"; ends with the draft-ready email. */
export async function draftArticle(postId: string): Promise<void> {
	const post = await getPostById(postId);
	if (!post || post.status !== 'shortlist') return;
	if (post.candidates && post.candidates.valid === false) {
		log(`selection invalid for ${postId} — drafting blocked`);
		return;
	}
	const picks: PickResult[] = (post.candidates?.picked ?? []).map((p) => ({
		listing_id: p.listing_id,
		title: p.title,
		url: p.url,
		domain: p.domain,
		note: p.note
	}));
	if (picks.length === 0) {
		log(`no confirmed candidates on ${postId} — run the selection first`);
		return;
	}
	const frame: CaseFrame = post.candidates?.frame ?? {
		goal: `Give the reader a working path to: ${post.title}`,
		acceptance_criteria: [],
		requirements: []
	};
	const frameContext = `CASE FRAME — goal: ${frame.goal} · acceptance criteria: ${frame.acceptance_criteria.join('; ')} · requirements: ${frame.requirements.join('; ')}`;

	const { system: skillGuidance, warnings } = await loadSkillGuidance();
	for (const w of warnings) log(w);
	const trail: ReasoningEntry[] = [...(post.reasoningTrail ?? [])];
	if (warnings.length > 0) trail.push({ step: 'skills', rationale: warnings.join('; ') });
	trail.push({ step: 'drafting from confirmed picks', rationale: `${picks.length} picks confirmed by the owner on the draft surface` });

	const synopsis = post.tabs.problem?.synopsis ?? post.title;
	log(`drafting ${post.id} ("${post.title}") from ${picks.length} confirmed picks`);

	// 1. tab 1 — problem intro + synopsis (plain text: JSON mode is flaky on
	// both providers; prose needs no structured output anyway)
	try {
		const t1 = await draftTextRetry(
			`${skillGuidance}\n\nYou are writing tab 1 (the Problem) of a weekly resolve article. Problem title: "${post.title}". Working synopsis: "${synopsis}".${post.readerSourced ? '\nIMPORTANT: this topic was suggested by a reader — explicitly credit the reader community in the intro (no names; "a reader suggestion" is enough).' : ''}\n\nOutput exactly two sections, no preamble:\nINTRO: 2-3 short paragraphs, friendly colleague-over-coffee voice\nSYNOPSIS: a tight 2-3 sentence synopsis of the problem`,
			'Write tab 1.',
			700
		);
		const intro = t1.replace(/\s*SYNOPSIS:[\s\S]*$/i, '').replace(/^\s*INTRO:\s*/i, '').trim();
		const synopsisOut = (t1.match(/SYNOPSIS:\s*([\s\S]+)$/i)?.[1] ?? '').trim();
		trail.push({ step: 'tab 1 — problem', rationale: 'intro + synopsis drafted in te9 voice' });
		// persist incrementally so a failed later tab still leaves content
		await mergeTabs(postId, { problem: { intro: intro || synopsis, synopsis: synopsisOut || synopsis } });
	} catch (e) {
		log('tab 1 drafting failed:', e);
	}

	// 2. tab 2 — solution paths; the notes come from the selection analysis
	try {
		const t2 = await draftTextRetry(
			`${skillGuidance}\n\nYou are writing tab 2 (Solution paths) of the resolve article "${post.title}". ${frameContext}\nSelection analysis: ${post.candidates?.summary ?? ''}\nPicked items (notes already written by the analyst):\n${picks.map((p, i) => `${i + 1}. ${p.title} (${p.url}) — ${p.note}`).join('\n')}\n\nWrite ONLY the tab's intro: 2 short paragraphs on the solution landscape for this problem, framing why these paths work. No preamble, no headers.`,
			'Write the tab 2 intro.',
			500
		);

		trail.push({ step: 'tab 2 — solution paths', picked: picks.map((p) => ({ listing_id: p.listing_id, title: p.title })), rationale: `${picks.length} owner-confirmed picks carried into the draft` });
		await mergeTabs(postId, {
			solutions: {
				intro: t2,
				items: picks
			}
		});
	} catch (e) {
		log('tab 2 drafting failed:', e);
	}

	// 3. tab 3 — the copy-feedable spec
	try {
		const t3 = await draftTextRetry(
			`${skillGuidance}\n\nYou are writing tab 3 (The spec) of the resolve article "${post.title}". It must be a HIGH-LEVEL SPEC the reader can copy and feed to ANY LLM so the LLM can get started solving this problem in the reader's own context. ${frameContext}\nInclude: goal, constraints to state, inputs the LLM should ask for, step shape, acceptance criteria to check against, references/shape/patterns that help (mention the corpus items by name where they fit), and a short "how to adapt" note. Markdown, no preamble.`,
			`Problem: ${post.title}. Synopsis: ${synopsis}. Solution items: ${picks.map((p) => `${p.title} — ${p.note}`).join('; ')}.`,
			900
		);
		trail.push({ step: 'tab 3 — the spec', rationale: 'copy-feedable spec drafted' });
		await mergeTabs(postId, { spec: { body: t3.trim() } });
	} catch (e) {
		log('tab 3 drafting failed:', e);
	}

	// 4. tab 4 — the "your take" grilling prompt (publish-time, stored, self-contained)
	try {
		const t4 = await draftTextRetry(
			`You are writing tab 4 ("your take") of the resolve article "${post.title}". It is a PROMPT the reader copies into THEIR OWN LLM. The prompt must be self-contained (works with zero external fetches) and must:
1. Tell the reader's LLM to run a relentless one-question-at-a-time interview (a grilling protocol, condensed from the grill-with-docs methodology: sharpen a vague plan into a spec, one question per turn, lettered options where possible, update a running glossary of decisions, never move on until the current question is answered).
2. Embed the reader's situation discovery: the LLM must ask about the reader's own context, constraints, stack, and expertise, then produce a spec with those wired in.
3. Carry the article's context inline: the problem ("${post.title}"), its synopsis, the case frame (goal, acceptance criteria, requirements), and the solution paths (item names + one-line notes).
Markdown. Address the reader ("your"). No preamble before the prompt itself.`,
			`Problem: ${post.title}. Synopsis: ${synopsis}. ${frameContext} Solution items: ${picks.map((p) => `${p.title} — ${p.note}`).join('; ')}.`,
			900
		);
		trail.push({ step: 'tab 4 — your take', rationale: 'grilling prompt derived and stored (publish-time)' });
		await mergeTabs(postId, { 'your-take': { prompt: t4.trim() } });
	} catch (e) {
		log('tab 4 drafting failed:', e);
	}

	// finalize: draft ready → email the owner — but NEVER ship an empty
	// article: if every tab came back empty, revert to the shortlist so the
	// owner can retry drafting (providers may have been down)
	const done = await getPostById(postId);
	const contentOk =
		(done?.tabs.problem?.intro?.length ?? 0) > 40 ||
		(done?.tabs.spec?.body?.length ?? 0) > 80 ||
		(done?.tabs['your-take']?.prompt?.length ?? 0) > 80;
	if (!contentOk) {
		await setPostStatus(postId, 'shortlist');
		log('drafting produced no usable content — reverted to shortlist for retry (no email sent)');
		return;
	}
	await setPostStatus(postId, 'draft');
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
	if (!post || (post.status !== 'draft' && post.status !== 'drafting' && post.status !== 'shortlist')) return false;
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
