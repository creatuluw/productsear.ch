// Voyage AI rerank client. Re-scores candidate docs against a query with a
// cross-encoder — far stronger relevance than bi-encoder cosine alone.
// ponytail: raw fetch, no SDK. Shares VOYAGE_API_KEY with embeddings.
// rerank-3-lite (Sep 2026): drop-in upgrade over rerank-2.5-lite — same API,
// price and 32k context, +1.1% quality, and score distributions are calibrated
// to rerank-2.5 so RELEVANCE_FLOOR carries over. Rollback: set
// RERANK_MODEL=rerank-2.5-lite (env wins over this default), no code change.

const RERANK_URL = 'https://api.voyageai.com/v1/rerank';
const RERANK_MODEL = process.env.RERANK_MODEL ?? 'rerank-3-lite';

export interface RerankHit {
	index: number;
	score: number;
}

export interface RerankWithBaseline {
	hits: RerankHit[];
	/** median score of the injected anchor docs for THIS query — the per-query
	 * "irrelevant" baseline the reranker's training loss leaves free. Cutoffs on
	 * score-minus-baseline are shift-invariant and comparable across queries;
	 * cutoffs on raw scores are not (cross-encoder calibration, 2026-12 round 2). */
	baseline: number;
}

// Frozen anchor docs: fluent English, permanently off-topic for a dev-tools
// corpus. They estimate each query's noise baseline. They are part of the
// threshold contract — swap one and every calibrated gate must be re-tuned.
// (Method + reasoning: cross-encoder scores are shift-invariant per query, so
// raw-score floors abstain at query-phrasing-dependent rates; anchors cancel
// the free constant exactly. Keep candidate count constant across calls.)
const ANCHOR_DOCS = [
	'The Baltic dry index rose three percent last week on stronger iron ore shipments out of Brazil.',
	'Sourdough starters need a one-to-one-to-one feeding ratio to stay active at room temperature.',
	'Annual rainfall in the Atacama Desert averages under fifteen millimetres per year.'
];
const ANCHOR_VERSION = 'anchor-set-1';

/**
 * Rerank documents against a query WITH anchor-baseline calibration.
 * Returns candidate hits (index into `documents`, best-first) plus the query's
 * anchor baseline. Costs 3 extra pairs per call (~6% more rerank compute),
 * batched in the same request.
 */
export async function rerankWithBaseline(
	query: string,
	documents: string[],
	topK: number
): Promise<RerankWithBaseline> {
	const all = [...documents, ...ANCHOR_DOCS];
	const res = await fetch(RERANK_URL, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`
		},
		body: JSON.stringify({
			query,
			documents: all,
			model: RERANK_MODEL,
			top_k: all.length,
			truncation: true
		}),
		signal: AbortSignal.timeout(30_000)
	});
	if (!res.ok) throw new Error(`Voyage rerank ${res.status}: ${await res.text()}`);
	const json = (await res.json()) as { data: { index: number; relevance_score: number }[] };
	const cand: RerankHit[] = [];
	const anchorScores: number[] = [];
	for (const d of json.data) {
		if (d.index < documents.length) cand.push({ index: d.index, score: d.relevance_score });
		else anchorScores.push(d.relevance_score);
	}
	// top_k may truncate before anchors are scored; fall back to a fixed
	// conservative baseline when that happens (anchors never outrank real
	// candidates for sane queries — the truncation path is defensive only).
	const baseline = anchorScores.length
		? median(anchorScores)
		: 0.35;
	cand.length = Math.min(topK, cand.length);
	return { hits: cand, baseline };
}

function median(xs: number[]): number {
	const s = [...xs].sort((a, b) => a - b);
	const mid = Math.floor(s.length / 2);
	return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/**
 * Rerank documents against a query. Returns hits (index into `documents` +
 * relevance score on a 0–1 scale), best-first, length min(topK, documents.length).
 * Scores are exposed so callers can apply a relevance floor — honest counts.
 */
export async function rerank(query: string, documents: string[], topK: number): Promise<RerankHit[]> {
	const { hits } = await rerankWithBaseline(query, documents, topK);
	return hits;
}

export { RERANK_MODEL, ANCHOR_VERSION };
