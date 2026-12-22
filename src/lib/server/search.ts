import { sql } from 'drizzle-orm';
import { db } from './db';
import { embedQuery } from './embeddings';
import { rerankWithBaseline, ANCHOR_VERSION } from './rerank';

export interface SearchResult {
	id: number;
	title: string;
	url: string;
	domain: string | null;
	excerpt: string | null;
	tags: string | null;
	purpose: string | null;
	category: string | null;
	vecDistance: number;
	textRank: number;
	rrf: number;
	rerankScore: number | null;
	snippet: string;
	dateAdded: string | null;
}

interface PoolRow extends Record<string, unknown> {
	bookmark_id: number;
	title: string;
	url: string;
	domain: string | null;
	excerpt: string | null;
	tags: string | null;
	purpose: string | null;
	category: string | null;
	when_to_use: string | null;
	how_to_use: string | null;
	relevance: string | null;
	raindrop_created_at: string | null;
	markdown: string | null;
	vec_distance: number | null;
	text_rank: number | null;
	rrf: number;
	snippet: string;
}

export interface SearchResponse {
	results: SearchResult[];
	/** results just under the strong floor — only populated when at least one
	 * strong match exists, so nonsense queries can never surface close matches */
	closeResults: SearchResult[];
	/** total close matches (across all pages; only the first page is returned) */
	closeTotal: number;
	/** total results that cleared the relevance floor (across all pages) */
	total: number;
	page: number;
	pageSize: number;
	/** true when the strong-match list ended because the pool was exhausted, not the floor */
	poolLimited: boolean;
	/** median anchor-doc rerank score for this query (calibration baseline) */
	rerankBaseline?: number | null;
}

// RRF retrieves this many candidates, then the cross-encoder reranker scores
// them and the relevance floor decides what is actually a match. 300 (up from
// 100, up from 50): the agent-harness gauntlet (2026-12-22) proved retrieval —
// not reranking — was the bottleneck. Canonical listings (cline, zot.sh,
// deepseek-harness, deepagents…) sat at vec-rank 100–300 for broad topical
// queries and never reached the reranker; every one of them scored STRONG once
// given to it. Measured at pool 300: same p50 latency (~2.5s/query, Voyage
// batches server-side), 3x rerank tokens on uncached queries (pool cache
// makes it page-1-only per query).
const RERANK_POOL = Number(process.env.RERANK_POOL ?? '300');
// Per-signal candidate list length before fusion — must match RERANK_POOL,
// otherwise the side truncation (not the fused rank) becomes the bottleneck.
// Each side contributes its own top-k only, so a doc absent from one side just
// earns that side's absence — instead of the old full-corpus ranking, where an
// empty lexical half ranked everything 0 and arbitrary tie-breaks promoted
// junk into the pool.
const SIDE_K = 300;
// rerank-3-lite relevance floor: calibrated so entries users call "should be
// found" (≈0.64+) survive and noise (≤0.45) does not. rerank-3 score
// distributions are calibrated to rerank-2.5, so the floor carries over —
// re-verify with scripts/calibrate-floor.ts after any rerank model change.
export const RELEVANCE_FLOOR = 0.45;
// Close-match band lower bound: rerank scores in [CLOSE_MATCH_FLOOR, floor)
// count as "close matches", shown (labeled) under the strong results. Must sit
// above the measured nonsense ceiling (≈0.36 for rerank-2.5; nonsense queries
// additionally can never show close matches because the band requires a strong
// match to exist). Re-check the ceiling via scripts/calibrate-floor.ts.
export const CLOSE_MATCH_FLOOR = 0.36;
// The reranker sees the page body too — the embedder already does, and without
// it the reranker under-scores bookmarks whose signal lives in the body.
// 4000 chars (was 1200): rerank-3 handles up to 32k tokens, and long-doc
// retrieval is exactly where rerank-3 gains most over rerank-2.5.
const RERANK_DOC_CHARS = 4000;

// Noise gate thresholds (see the gate comment in hybridSearch). NOISE_VEC_DISTANCE
// sits just under the observed normal-query p95 of nearest-neighbor cosine
// distance (0.669 over 150 queries) — above it, the query has no semantic home
// here. NOISE_RERANK_CEILING sits just above the measured noise-query rerank
// tops (0.507–0.510) and below the lowest genuinely-relevant top scores on
// legitimate far-queries (0.53).
const NOISE_VEC_DISTANCE = 0.62;
const NOISE_RERANK_CEILING = 0.52;

// Calibrated (anchor-baseline) gates — see rerank.ts for the method. Raw
// cross-encoder floors abstain at query-phrasing-dependent rates because the
// training loss leaves a per-query offset free; score-minus-anchor-baseline is
// shift-invariant. Both env-overridable for live tuning without redeploy.
// CALIBRATED_GATE: a strong match must beat the query's noise baseline by this
// much (initial value conservative; re-tune from search_events margins after
// the gauntlet suite runs). NOISE_MARGIN: OR'd into the noise gate — a far
// query whose best result barely clears its own noise baseline has no subject
// here.
const CALIBRATED_GATE = Number(process.env.RERANK_CALIBRATED_GATE ?? '0.10');
const NOISE_MARGIN = Number(process.env.RERANK_NOISE_MARGIN ?? '0.08');

// Per-query ranked-pool cache so page 2+ slices the SAME reranked list page 1
// served. Fixes the cross-page duplicate/drop defect (each page used to re-run
// the whole pipeline; Voyage score drift re-shuffled the floor boundary between
// calls) and halves latency for pagination. 60s TTL, default-floor only.
const POOL_CACHE_TTL_MS = 60_000;
const poolCache = new Map<string, { ts: number; strong: SearchResult[]; close: SearchResult[]; poolLimited: boolean; baseline: number }>();

function rerankText(r: {
	title: string;
	purpose: string | null;
	excerpt: string | null;
	tags: string | null;
	category?: string | null;
	when_to_use?: string | null;
	how_to_use?: string | null;
	relevance?: string | null;
	markdown?: string | null;
}): string {
	// The cross-encoder decides relevance from this text alone. Feed it the
	// analysis fields (category/when_to_use/how_to_use/relevance — populated on
	// ~all listings) plus page content: "when to use"/"how to use" carry the
	// problem-and-use-case language that problem-style queries are matched on,
	// and without them the reranker judged on title+purpose alone and promoted
	// vocabulary-adjacent partial fits (measured 2026-12-13 gauntlet).
	return [
		r.title,
		r.category,
		r.purpose,
		r.when_to_use,
		r.how_to_use,
		r.relevance,
		r.excerpt,
		r.tags,
		(r.markdown ?? '').slice(0, RERANK_DOC_CHARS)
	]
		.filter(Boolean)
		.join(' · ');
}

/**
 * Hybrid search over the bookmark corpus using Reciprocal Rank Fusion (RRF),
 * then cross-encoder rerank with a relevance floor and 20/page pagination.
 * Only good matches are returned; `total` is the honest count.
 */
export async function hybridSearch(
	query: string,
	page = 1,
	pageSize = 20,
	/** relevance-floor override — the resolve recall stage casts a wider net
	 * (analysis filters quality, not the floor) */
	floor = RELEVANCE_FLOOR
): Promise<SearchResponse> {
	// Serve pages 2+ from the cached ranked pool when one exists (60s TTL).
	const cacheKey = `${floor}::${query.trim().toLowerCase()}`;
	const cached = floor === RELEVANCE_FLOOR ? poolCache.get(cacheKey) : undefined;
	if (cached && Date.now() - cached.ts < POOL_CACHE_TTL_MS) {
		const start = (page - 1) * pageSize;
		return {
			results: cached.strong.slice(start, start + pageSize),
			closeResults: page === 1 ? cached.close.slice(0, pageSize) : [],
			closeTotal: cached.close.length,
			total: cached.strong.length,
			page,
			pageSize,
			poolLimited: cached.poolLimited,
			rerankBaseline: cached.baseline
		};
	}
	const poolSize = Math.max(pageSize, RERANK_POOL);
	const queryVec = await embedQuery(query);

	const rows = (await db.execute<PoolRow>(sql`
		-- Lexical half with OR-folded lexemes: plainto_tsquery ANDs every term,
		-- which empties the half entirely for sentence queries ("i need to deliver
		-- a report tomorrow" matches nothing). OR-matching gives ts_rank something
		-- to rank. Per-side top-k lists fused with FULL JOIN — a doc found by
		-- only one side earns only that side's RRF contribution.
		WITH q AS (
			SELECT replace(plainto_tsquery('english', ${query})::text, '&', '|')::tsquery AS tsq
		),
		vec_side AS (
			SELECT e.bookmark_id,
				(e.embedding <=> ${`[${queryVec.join(',')}]`}::vector) AS vec_distance,
				ROW_NUMBER() OVER (ORDER BY e.embedding <=> ${`[${queryVec.join(',')}]`}::vector) AS vec_rank
			FROM te9_dev.bookmark_embeddings e
			ORDER BY vec_distance
			LIMIT ${SIDE_K}
		),
		text_side AS (
			SELECT e.bookmark_id,
				ts_rank(e.search_tsv, q.tsq) AS text_rank_value,
				ROW_NUMBER() OVER (ORDER BY ts_rank(e.search_tsv, q.tsq) DESC) AS text_pos_rank
			FROM te9_dev.bookmark_embeddings e CROSS JOIN q
			WHERE e.search_tsv @@ q.tsq
			ORDER BY text_rank_value DESC
			LIMIT ${SIDE_K}
		)
		SELECT
			coalesce(v.bookmark_id, t.bookmark_id) AS bookmark_id,
			b.title, b.url, b.domain, b.excerpt, b.tags,
			b.raindrop_created_at,
			a.purpose, a.category, a.when_to_use, a.how_to_use, a.relevance, c.markdown,
			v.vec_distance,
			t.text_rank_value AS text_rank,
			coalesce(1.0 / (60 + v.vec_rank), 0) + coalesce(1.0 / (60 + t.text_pos_rank), 0) AS rrf,
			COALESCE(
				ts_headline('english', b.excerpt, plainto_tsquery('english', ${query}),
					'MaxWords=35, MinWords=10'),
				''
			) AS snippet
		FROM vec_side v
		FULL OUTER JOIN text_side t ON t.bookmark_id = v.bookmark_id
		JOIN te9_dev.bookmarks b ON b.id = coalesce(v.bookmark_id, t.bookmark_id)
		LEFT JOIN te9_dev.bookmark_analysis a ON a.bookmark_id = b.id
		LEFT JOIN te9_dev.bookmark_content c ON c.bookmark_id = b.id
		ORDER BY rrf DESC, coalesce(v.vec_rank, 999999) ASC
		LIMIT ${poolSize}
	`));

	// Dedupe by normalized URL (strip query/fragment — raindrop sync keeps
	// ?ref=… variants as separate rows, wasting pool slots and result slots
	// with the same listing twice). rows arrive ordered by rrf DESC, so first
	// occurrence = best rank.
	const seenUrls = new Set<string>();
	const deduped = rows.filter((r) => {
		const key = r.url.split(/[?#]/)[0].toLowerCase();
		if (seenUrls.has(key)) return false;
		seenUrls.add(key);
		return true;
	});

	const mapped: SearchResult[] = deduped.map((r) => ({
		id: r.bookmark_id,
		title: r.title,
		url: r.url,
		domain: r.domain,
		excerpt: r.excerpt,
		tags: r.tags,
		purpose: r.purpose,
		category: r.category,
		vecDistance: r.vec_distance === null ? 0 : Number(r.vec_distance),
		textRank: r.text_rank === null ? 0 : Number(r.text_rank),
		rrf: Number(r.rrf),
		rerankScore: null,
		snippet: r.snippet,
		dateAdded: r.raindrop_created_at ? new Date(r.raindrop_created_at).toISOString() : null
	}));

	if (mapped.length === 0) {
		return { results: [], closeResults: [], closeTotal: 0, total: 0, page: 1, pageSize, poolLimited: false };
	}

	// Cross-encoder scores over the whole pool, floor applied after. Anchors
	// ride along in the same request to measure this query's noise baseline.
	try {
		const { hits, baseline } = await rerankWithBaseline(
			query,
			deduped.map(rerankText),
			deduped.length
		);
		for (const h of hits) mapped[h.index].rerankScore = h.score;

		// Noise gate: a query whose nearest semantic neighbor is far away
		// (minVecDistance >= NOISE_VEC_DISTANCE) AND whose best rerank score sits
		// in the uncertain band (< NOISE_RERANK_CEILING) has no real subject in
		// this corpus — everything it would surface is vocabulary-adjacent noise.
		// Measured on the 2026-12-13 gauntlet: catches gibberish + word-salad
		// queries ("asdf jkl qwerty uiop", "totally unrelated grand piano mars",
		// which surfaced 3 strong + 40 close results) while keeping all 20
		// legitimate long-tail queries whose nearest neighbor is also far —
		// their genuine matches rerank ≥ 0.53. Only applies at the default floor
		// (resolve's wider recall is analysis-filtered, not floor-filtered).
		const minVecDistance = Math.min(
			...rows.filter((r) => r.vec_distance !== null).map((r) => Number(r.vec_distance))
		);
		const topRerankScore = hits[0]?.score ?? 0;
		const topMargin = topRerankScore - baseline;
		const isNoise =
			minVecDistance >= NOISE_VEC_DISTANCE &&
			(topRerankScore < NOISE_RERANK_CEILING || topMargin < NOISE_MARGIN);
		if (floor === RELEVANCE_FLOOR && isNoise) {
			poolCache.set(cacheKey, { ts: Date.now(), strong: [], close: [], poolLimited: false, baseline });
			if (poolCache.size > 200) {
				const oldest = [...poolCache.entries()].sort((a, b) => a[1].ts - b[1].ts)[0];
				if (oldest) poolCache.delete(oldest[0]);
			}
			return {
				results: [],
				closeResults: [],
				closeTotal: 0,
				total: 0,
				page,
				pageSize,
				poolLimited: false
			};
		}

		const strong = hits
			.filter((h) => h.score >= floor)
			// Calibrated gate (default floor only): must beat this query's own
			// anchor-measured noise baseline by CALIBRATED_GATE. Raw floors cannot
			// do this — cross-encoder scores carry a per-query offset.
			.filter((h) => floor !== RELEVANCE_FLOOR || h.score - baseline >= CALIBRATED_GATE)
			.map((h) => mapped[h.index]);
		const poolLimited = strong.length === hits.length; // floor never kicked in

		// Close-match band: scores just under the floor. Only when the caller did
		// not override the floor (resolve recall casts a wider net — analysis
		// filters there, not tiers) AND at least one strong match exists, so a
		// nonsense query can never surface anything: its best score sits below the
		// floor, which closes the band entirely.
		const closeTier = floor === RELEVANCE_FLOOR;
		const hasStrong = (hits[0]?.score ?? 0) >= RELEVANCE_FLOOR;
		const close =
			closeTier && hasStrong
				? hits.filter((h) => h.score >= CLOSE_MATCH_FLOOR && h.score < floor).map((h) => mapped[h.index])
				: [];

		const start = (page - 1) * pageSize;
		if (floor === RELEVANCE_FLOOR) {
			poolCache.set(cacheKey, {
				ts: Date.now(),
				strong,
				close,
				poolLimited,
				baseline
			});
			if (poolCache.size > 200) {
				const oldest = [...poolCache.entries()].sort((a, b) => a[1].ts - b[1].ts)[0];
				if (oldest) poolCache.delete(oldest[0]);
			}
		}
		return {
			results: strong.slice(start, start + pageSize),
			closeResults: page === 1 ? close.slice(0, pageSize) : [],
			closeTotal: close.length,
			total: strong.length,
			page,
			pageSize,
			poolLimited,
			rerankBaseline: baseline
		};
	} catch (e) {
		console.error('rerank failed, returning RRF order:', e);
		const start = (page - 1) * pageSize;
		return { results: mapped.slice(start, start + pageSize), closeResults: [], closeTotal: 0, total: mapped.length, page, pageSize, poolLimited: true, rerankBaseline: null };
	}
}
