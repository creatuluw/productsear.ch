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
import { buildBallotHtml, buildDigestHtml, buildDraftReadyHtml, buildShortlistHtml, sendResolveEmail } from './emails';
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
	updateBallotSynopses,
	setSuggestionStatus,
	slugExists,
	updatePostCandidates,
	updatePostDraft
} from './queries';
import type { CandidatePick, CandidateSet, CaseFrame, ReasoningEntry, ResolveTabs, SynopsisOption } from './types';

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

/** The skills reach the deployment in one of two ways, never via the repo:
 * 1. a Railway volume mounted at SKILLS_DIR (preferred once the plan allows), or
 * 2. Railway variables carrying the file contents (SKILL_TE9_WRITING,
 *    SKILL_TE9_STYLE, SKILL_ANTISLOP, SKILL_UNSLOP).
 * When both are absent the pipeline degrades to built-in style guidance and
 * logs a warning — drafting still works, just without the owner's voice. */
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
	const gapArchetypes = ARCHETYPES.filter((a) => !readers.some((r) => r.archetype === a.slug))
		.slice(0, 8)
		.map((a) => `${a.slug} (${a.name})`);
	const readerBrief = readers.slice(0, 3).length
		? readers
				.slice(0, 3)
				.map((s) => `- suggestion_id: ${s.id} · kind: ${s.kind} · archetype: ${s.archetype ?? '—'} · submission: "${s.body}"`)
				.join('\n')
		: '(none this week)';
	const needFromCorpus = Math.max(0, 3 - Math.min(readers.length, 3));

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
Fill the remaining ${needFromCorpus} slot${needFromCorpus === 1 ? '' : 's'} with corpus-signal problems (archetype coverage gaps: ${gapArchetypes.join(', ')}) — set source "corpus", no suggestion_id.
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
		// fallback: raw reader candidates, reader-facing copy (no instruction text)
		synopses = readers.slice(0, 3).map((s, i) => ({
			key: String.fromCharCode(97 + i),
			title: s.body.length > 90 ? `${s.body.slice(0, 87)}...` : s.body,
			synopsis: `Reader suggestion (${s.kind === 'solution' ? 'a solution idea' : 'a future problem'}): ${s.body}`,
			excerpt: s.body.length > 90 ? `…${s.body.slice(87)}` : '',
			archetype: s.archetype ?? 'utility-other',
			source: 'reader' as const,
			suggestion_id: s.id
		}));
	}

	if (synopses.length === 0) return { ballotWeek: week, sent: false, reason: 'no candidates could be generated' };

	// decided ballots are replaced on force (re-run), fresh weeks insert new
	const ballot = existing && force ? await updateBallotSynopses(existing.id, synopses) : await insertBallot(week, synopses);

	const mail = await sendResolveEmail(`Resolve ballot ${week} — pick this week's problem`, buildBallotHtml(ballot));
	log(`ballot ${week}: ${synopses.length} synopses (${synopses.filter((s) => s.source === 'reader').length} reader, ${synopses.filter((s) => s.source === 'corpus').length} corpus), email ${mail.sent ? 'sent' : `NOT sent — ${mail.reason}`}`);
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

	// selection stage: search + case frame + candidate analysis run in the
	// background — the owner then reviews the shortlist before drafting
	await setPostStatus(post.id, 'shortlisting');
	void runSelection(post.id).catch((e) => log(`background selection failed for ${post.id}:`, e));
	return { postId: post.id, reason: 'selection started — shortlist email coming' };
}

// --- tab-2 candidate selection: an integral pipeline stage. Recall (search +
// embeddings + rankings) builds a scored pool; the case frame states the bar;
// the LLM analyzes EVERY candidate against it — 3 picks + ~10 ranked
// alternates — and the owner chooses/edits/swaps before drafting begins.

interface PoolCandidate {
	listing_id: number;
	title: string;
	url: string;
	domain: string | null;
	purpose: string | null;
	snippet: string | null;
	/** best reciprocal-rank-fusion score across the derived queries */
	rrf: number;
	/** best cross-encoder relevance score (0–1), null when rerank skipped it */
	rerankScore: number | null;
	/** best embedding distance (lower = closer to a query) */
	vecDistance: number | null;
	/** how many of the derived queries surfaced this item — agreement signal */
	queryHits: number;
}

interface PickResult {
	listing_id: number;
	title: string;
	url: string;
	domain: string | null;
	note: string;
}

interface SelectionResult {
	picked: CandidatePick[];
	alternates: CandidatePick[];
	frame: CaseFrame;
	summary: string;
	trail: ReasoningEntry[];
}

/** Stage 1 — recall. Derive queries, run hybrid search (embeddings + full-text
 * + rank fusion + cross-encoder rerank) per query, and merge the hits into one
 * scored candidate pool. Every ranking signal is kept: the analysis stage
 * reads them as evidence, not as the decision. */
export async function searchCorpusPool(
	problemTitle: string,
	problemSynopsis: string
): Promise<{ pool: PoolCandidate[]; trail: ReasoningEntry[]; queryCount: number }> {
	const trail: ReasoningEntry[] = [];
	let queries: string[] = [];
	try {
		// plain-text derivation: JSON mode has been flaky on the providers —
		// one query per line parses tolerantly
		const { text } = await draftText(
			`A weekly resolve article needs solution-path items from a developer-tools corpus.
Problem: "${problemTitle}"
Synopsis: "${problemSynopsis}"
Write 4 diverse corpus-search queries (natural language, developer wording, different solution angles). The queries must look for TOOLS, LIBRARIES, PACKAGES or ARTICLES that SOLVE the problem — not management or process questions about it. One query per line, no numbering, no commentary.`,
			'4 queries, one per line:',
			250
		);
		queries = text
			.split('\n')
			.map((l) => l.replace(/^[\s\d.*\-)]+/, '').trim())
			.filter((l) => l.length >= 8 && l.length <= 120)
			.slice(0, 4);
	} catch (e) {
		log('query derivation failed:', e);
	}
	if (queries.length === 0) {
		// keyword fallback: distinctive words from the problem + the plain title
		const words = problemTitle.split(/\s+/).filter((w) => w.length > 4);
		queries = [problemTitle, words.slice(0, 4).join(' '), words.slice(-3).join(' ')].filter((q) => q.length >= 8);
	}
	if (queries.length < 2) queries.push(`${problemTitle} tools`);

	const byId = new Map<number, PoolCandidate>();
	for (const query of queries) {
		let hits: Array<{ id: number; title: string; url: string; domain: string | null; purpose: string | null; snippet: string; rrf: number; rerankScore: number | null; vecDistance: number }> = [];
		try {
			const res = await hybridSearch(query, 1, 8, 0.2);
			hits = (res.results ?? []).map((r) => ({
				id: r.id,
				title: r.title,
				url: r.url,
				domain: r.domain,
				purpose: r.purpose,
				snippet: r.snippet,
				rrf: r.rrf,
				rerankScore: r.rerankScore,
				vecDistance: r.vecDistance
			}));
		} catch (e) {
			log(`hybrid search failed for "${query}":`, e);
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
					rrf: h.rrf,
					rerankScore: h.rerankScore,
					vecDistance: h.vecDistance,
					queryHits: 1
				});
			}
		}
		trail.push({
			step: `corpus search: ${query}`,
			query,
			candidates: hits.slice(0, 5).map((h) => ({ listing_id: h.id, title: h.title })),
			rationale: `${hits.length} ranked hits`
		});
	}

	// composite order: cross-encoder relevance first, then cross-query
	// agreement, then fusion score — the pool the analysis stage receives
	const pool = [...byId.values()]
		.sort((a, b) => (b.rerankScore ?? -1) - (a.rerankScore ?? -1) || b.queryHits - a.queryHits || b.rrf - a.rrf)
		.slice(0, 15);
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
		const clean = (v: string) => v.trim().replace(/\s+(yes|no)[.\s]*$/i, '');
		if (res.goal) {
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

/** Stage 3 — analysis. The LLM reads the WHOLE pool with its ranking signals
 * and judges every candidate against the case frame. Output: up to 4 picks +
 * up to 10 ranked alternates, every verdict with fit + reason. A weak pool
 * must not be padded — fewer picks beats weak picks. */
export async function analyzeCandidates(
	pool: PoolCandidate[],
	frame: CaseFrame,
	problemTitle: string,
	queryCount: number
): Promise<{ picked: CandidatePick[]; alternates: CandidatePick[]; trail: ReasoningEntry[]; summary: string }> {
	const candidateTable = pool
		.map(
			(c, i) =>
				`${i + 1}. id=${c.listing_id} — "${c.title}" (${c.domain ?? 'unknown source'})
   purpose: ${c.purpose ?? '—'}
   snippet: ${c.snippet ?? '—'}
   ranking: rerank=${c.rerankScore?.toFixed(3) ?? 'n/a'} · rrf=${c.rrf.toFixed(4)} · vecDist=${c.vecDistance?.toFixed(3) ?? 'n/a'} · matched ${c.queryHits}/${queryCount} queries`
		)
		.join('\n');

	let picked: CandidatePick[] = [];
	let alternates: CandidatePick[] = [];
	let summary = 'analysis unavailable — falling back to ranking order';
	const trail: ReasoningEntry[] = [];
	const byId = new Map(pool.map((c) => [c.listing_id, c]));
	const brief = `You are the selection analyst for a resolve article: "${problemTitle}".
CASE FRAME — the bar every candidate must clear:
GOAL: ${frame.goal}
ACCEPTANCE CRITERIA:
${frame.acceptance_criteria.map((c) => `- ${c}`).join('\n')}
REQUIREMENTS:
${frame.requirements.map((r) => `- ${r}`).join('\n')}

Below is the FULL candidate pool from corpus search (hybrid: embeddings + full-text + rank fusion + cross-encoder rerank). The ranking numbers tell you how well each item matched the derived search queries — they are EVIDENCE, not the decision. Judge EVERY candidate against the case frame:
- fit: 0-10, how well it helps the reader reach the goal within the criteria and requirements.
- verdict "picked": your 2-4 strongest candidates — what the article will actually recommend. Never pad a weak pool.
- verdict "alternate": genuinely relevant but not top picks (up to 10 best of the rest) — the owner may swap them in.
- verdict "dropped": fails the frame (off-topic, essay with no usable artifact, redundant, wrong audience, ...) — say why.
- reason: ONE sentence, max 120 characters.
- ids: copy the candidate ids EXACTLY as shown after id= — they are large integers, not positions.
- notes: for each "picked" id, a 1-2 sentence note for the article's Solution paths tab, written for the reader and tied to the goal.

	CANDIDATE POOL:
${candidateTable}`;

	/** LLMs use wildly different verdict vocabularies across runs ('rejected',
	 * 'top pick', 'backup', 'discard', ...) — normalize into our three buckets. */
	const bucketOf = (verdict: string): 'picked' | 'alternate' | 'dropped' => {
		const w = verdict.toLowerCase();
		if (/(pick|select|chose|chosen|shortlist|recommend)/.test(w)) return 'picked';
		if (/(alternat|backup|reserve|runner|swap|second)/.test(w)) return 'alternate';
		return 'dropped';
	};

	try {
		const { data: res } = await draftJson<{
			analysis: Array<{ id: number; verdict: 'picked' | 'alternate' | 'dropped'; fit: number; reason: string }>;
			overall: string;
			notes: Array<{ id: number; note: string }>;
		}>(
			brief,
			'Return JSON: {"analysis":[{"id":123,"verdict":"picked","fit":8,"reason":"..."}],"overall":"2 sentences on the pool as a whole","notes":[{"id":123,"note":"..."}]} — EVERY pool id must appear exactly once in analysis.',
			1800
		);
		const verdicts = res.analysis ?? [];
		if (verdicts.length === 0) throw new Error('analysis returned no verdicts');
		const noteList = Array.isArray(res.notes) ? res.notes : [];
		const noteById = new Map(noteList.map((n) => [n.id, n.note]));
		// LLMs sometimes echo the pool POSITION instead of the listing id — accept both
		const toPick = (v: { id: number; fit: number; reason: string }, noteOverride?: string): CandidatePick | null => {
			const c = byId.get(v.id) ?? (Number.isInteger(v.id) && v.id >= 1 && v.id <= pool.length ? pool[v.id - 1] : null);
			if (!c) return null;
			return {
				listing_id: c.listing_id,
				title: c.title,
				url: c.url,
				domain: c.domain,
				note: noteOverride ?? c.purpose?.slice(0, 200) ?? c.title,
				fit: v.fit,
				reason: v.reason?.slice(0, 400) ?? ''
			};
		};
		picked = verdicts
			.filter((v) => bucketOf(v.verdict) === 'picked')
			.sort((a, b) => b.fit - a.fit)
			.slice(0, 4)
			.map((v) => toPick(v, noteById.get(v.id)))
			.filter((x): x is CandidatePick => x !== null);
		// the model judged but picked nothing worth having? promote its top-fit
		// verdicts so the owner still gets a shortlist to react to
		if (picked.length === 0) {
			picked = verdicts
				.filter((v) => v.fit >= 5)
				.sort((a, b) => b.fit - a.fit)
				.slice(0, 3)
				.map((v) => toPick(v, noteById.get(v.id)))
				.filter((x): x is CandidatePick => x !== null);
			if (picked.length > 0) summary = `${summary} (no explicit picks — promoted top-fit verdicts)`;
		}
		alternates = verdicts
			.filter((v) => bucketOf(v.verdict) === 'alternate' && !picked.some((p) => p.listing_id === v.id))
			.sort((a, b) => b.fit - a.fit)
			.slice(0, 10)
			.map((v) => toPick(v))
			.filter((x): x is CandidatePick => x !== null);
		summary = res.overall ?? summary;
	} catch (e) {
		// JSON mode failed — plain-text fallback: "id | verdict | fit | reason"
		log('candidate analysis JSON failed — trying plain-text analysis:', e);
		try {
			const { text } = await draftText(
				`${brief}

OUTPUT FORMAT (strict, one line per candidate, no other text):
id | picked | fit | reason
id | alternate | fit | reason
id | dropped | fit | reason
Every pool id must appear exactly once.`,
				'Analyze:',
				1600
			);
			const verdicts: Array<{ id: number; verdict: 'picked' | 'alternate' | 'dropped'; fit: number; reason: string }> = [];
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
			const noteMatch = text.match(/notes?:([\s\S]*)$/i);
			const noteText = noteMatch ? noteMatch[1] : '';
			const toPick = (v: { id: number; fit: number; reason: string }): CandidatePick | null => {
				const c = byId.get(v.id) ?? (Number.isInteger(v.id) && v.id >= 1 && v.id <= pool.length ? pool[v.id - 1] : null);
				if (!c) return null;
				return { listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: v.fit, reason: v.reason };
			};
			picked = verdicts
				.filter((v) => v.verdict === 'picked')
				.sort((a, b) => b.fit - a.fit)
				.slice(0, 4)
				.map(toPick)
				.filter((x): x is CandidatePick => x !== null);
			alternates = verdicts
				.filter((v) => v.verdict === 'alternate')
				.sort((a, b) => b.fit - a.fit)
				.slice(0, 10)
				.map(toPick)
				.filter((x): x is CandidatePick => x !== null);
			if (verdicts.length > 0) {
				const maxFit = Math.max(...verdicts.map((v) => v.fit));
				const fitScale = maxFit > 0 && maxFit <= 1.5 ? 10 : 1;
				for (const v of verdicts) v.fit = Math.round(v.fit * fitScale);
			summary = `plain-text analysis: ${verdicts.length} candidates judged`;
			}
		} catch (e2) {
			log('plain-text analysis failed, falling back to ranking order:', e2);
			picked = pool
				.slice(0, 3)
				.map((c) => ({ listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: 5, reason: 'fallback: top-ranked by search (analysis unavailable)' }));
			alternates = pool
				.slice(3, 13)
				.map((c) => ({ listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: 4, reason: 'fallback: ranked lower by search' }));
		}
	}
	// final safety net: every path above must end with a reviewable shortlist —
	// an empty one falls back to ranking order with honest labeling
	if (picked.length === 0 && pool.length > 0) {
		log('all analysis passes ended with empty picks — ranking-order fallback');
		picked = pool
			.slice(0, 3)
			.map((c) => ({ listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: 5, reason: 'fallback: top-ranked by search (analysis came up empty)' }));
		alternates = pool
			.filter((c) => !picked.some((p) => p.listing_id === c.listing_id))
			.slice(0, 10)
			.map((c) => ({ listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: 4, reason: 'fallback: ranked lower by search' }));
		summary = 'ranking-order fallback — analysis passes came up empty; review picks carefully';
	}
	return { picked, alternates, trail, summary };
}

/** The full selection funnel: recall → case frame → analysis. */
export async function selectSolutionPaths(problemTitle: string, problemSynopsis: string): Promise<SelectionResult> {
	const { pool, trail: searchTrail, queryCount } = await searchCorpusPool(problemTitle, problemSynopsis);
	const { frame, trail: frameTrail } = await deriveCaseFrame(problemTitle, problemSynopsis);
	const { picked, alternates, trail: analysisTrail, summary } = await analyzeCandidates(pool, frame, problemTitle, queryCount);
	return { picked, alternates, frame, summary, trail: [...searchTrail, ...frameTrail, ...analysisTrail] };
}

/** Selection stage — runs right after a synopsis choice. Stores the case
 * frame, the LLM's picks and the ranked alternates on the post, and moves it
 * to 'shortlist' so the owner can choose/edit/swap before drafting. */
export async function runSelection(postId: string): Promise<boolean> {
	const post = await getPostById(postId);
	if (!post || post.status !== 'shortlisting') return false;
	const synopsis = post.tabs.problem?.synopsis ?? post.title;
	log(`selecting candidates for ${postId} ("${post.title}")`);
	const { picked, alternates, frame, summary, trail } = await selectSolutionPaths(post.title, synopsis);
	const candidates: CandidateSet = { frame, summary, picked, alternates };
	await updatePostCandidates(postId, candidates, trail);
	await setPostStatus(postId, 'shortlist');
	const mail = await sendResolveEmail(
		`Resolve shortlist ready — "${post.title}"`,
		buildShortlistHtml({ id: post.id, title: post.title, pickedCount: picked.length, alternateCount: alternates.length, frame, summary })
	);
	log(`shortlist ${postId}: ${picked.length} picks + ${alternates.length} alternates — email ${mail.sent ? 'sent' : `NOT sent (${mail.reason})`}`);
	return true;
}

/** The drafting run — consumes the OWNER-CONFIRMED picks from the shortlist
 * stage (never re-selects). Runs in the background after "write the
 * article"; ends with the draft-ready email. */
export async function draftArticle(postId: string): Promise<void> {
	const post = await getPostById(postId);
	if (!post || post.status !== 'shortlist') return;
	const candidates = post.candidates;
	const picks: PickResult[] = (candidates?.picked ?? []).map((p) => ({
		listing_id: p.listing_id,
		title: p.title,
		url: p.url,
		domain: p.domain,
		note: p.note
	}));
	if (picks.length === 0) {
		log(`no confirmed candidates on ${postId} — run selection first`);
		return;
	}
	const frame: CaseFrame = candidates?.frame ?? {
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

		/** draftText with one retry - providers flap; a second attempt usually lands. */
	const draftTextRetry = async (system: string, user: string, maxTokens: number): Promise<string> => {
		try {
			return (await draftText(system, user, maxTokens)).text;
		} catch (e) {
			log(`first attempt failed (${String(e).slice(0, 80)}) - retrying once`);
			return (await draftText(system, user, maxTokens)).text;
		}
	};

// 1. tab 1 - problem intro + synopsis (plain text: JSON mode is flaky on
	// both providers; prose needs no structured output anyway)
	try {
		const t1 = await draftTextRetry(
			`${skillGuidance}` + `\n\n` + `You are writing tab 1 (the Problem) of a weekly resolve article. Problem title: "${post.title}". Working synopsis: "${synopsis}".` + (post.readerSourced ? `\n\n` + `IMPORTANT: this topic was suggested by a reader — explicitly credit the reader community in the intro (no names; "a reader suggestion" is enough).` : '') + `\n\n` + `Output exactly two sections, no preamble:\nINTRO: 2-3 short paragraphs, friendly colleague-over-coffee voice\nSYNOPSIS: a tight 2-3 sentence synopsis of the problem`,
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

	// 2. tab 2 — solution paths; notes come from the selection analysis
	try {
		const t2 = await draftTextRetry(
			`${skillGuidance}` + `\n\n` + `You are writing tab 2 (Solution paths) of the resolve article "${post.title}". ` + frameContext + `\n\n` + `Selection analysis: ${candidates?.summary ?? ""}` + `\n\n` + `Picked items (notes already written by the analyst):\n${picks.map((p, i) => `${i + 1}. ${p.title} (${p.url}) — ${p.note}`).join("\n")}` + `\n\n` + `Write ONLY the intro for this tab: 2 short paragraphs on the solution landscape for this problem, framing why these paths work. No preamble, no headers.`,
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

