// Search logging — one append-only row per executed search, for the owner's
// "what are people searching for" view in the admin console. Fire-and-forget:
// logging must never slow down or fail a search (same contract as the
// search_misses insert in /api/search).

import { sql } from 'drizzle-orm';
import { db } from './db';
import { RERANK_MODEL, ANCHOR_VERSION } from './rerank';
import type { SearchResponse } from './search';

/** web = the site's own UI · api = external callers of GET /api/search · llm = the ?view=llm machine twin */
export type SearchSource = 'web' | 'api' | 'llm';

export function logSearch(query: string, source: SearchSource, results: number, tookMs: number): void {
	db.execute(
		sql`INSERT INTO te9_dev.search_logs (query, source, results, took_ms)
			VALUES (${query.slice(0, 300)}, ${source}, ${results}, ${Math.round(tookMs)})`
	).catch(() => {});
}

interface EventResult {
	id: number;
	title: string;
	url: string;
	score: number | null;
}

interface EventMetrics {
	scoreMax: number | null;
	scoreTop5Mean: number | null;
	strongCount: number;
	closeCount: number;
}

/**
 * Rich per-search log: matched results (top 20) + quality metrics in
 * te9_dev.search_events, so real traffic can sharpen the system later
 * (floor/band calibration, failure analysis, eval-set building).
 * Fire-and-forget, same contract as logSearch — never slows or fails a search.
 */
export function logSearchEvent(
	query: string,
	source: SearchSource,
	res: SearchResponse,
	tookMs: number
): void {
	const scored = res.results.slice(0, 20).map<EventResult>((r) => ({
		id: r.id,
		title: r.title.slice(0, 200),
		url: r.url,
		score: r.rerankScore
	}));
	const scores = res.results.map((r) => r.rerankScore).filter((s): s is number => s != null);
	const metrics: EventMetrics = {
		scoreMax: scores.length ? Math.max(...scores) : null,
		scoreTop5Mean: scores.length
			? scores.slice(0, 5).reduce((a, s) => a + s, 0) / Math.min(5, scores.length)
			: null,
		strongCount: res.results.length,
		closeCount: res.closeResults.length
	};
	db.execute(
		sql`INSERT INTO te9_dev.search_events
			(query, source, took_ms, total, close_total, pool_limited, rerank_model, top_results, metrics)
			VALUES (${query.slice(0, 300)}, ${source}, ${Math.round(tookMs)}, ${res.total},
				${res.closeTotal}, ${res.poolLimited}, ${RERANK_MODEL},
				${JSON.stringify(scored)}::jsonb, ${JSON.stringify({ ...metrics, rerankBaseline: res.rerankBaseline ?? null, anchorVersion: ANCHOR_VERSION })}::jsonb)`
	).catch(() => {});
}
