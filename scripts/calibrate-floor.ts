// Calibrate RELEVANCE_FLOOR + CLOSE_MATCH_FLOOR: score distributions for real
// vs nonsense queries under the CURRENT pipeline (per-side LIMIT, OR-folded
// lexical half, rerank doc = first 4000 chars, RERANK_MODEL from .env).
// Run after any rerank-model or corpus change.
import postgres from 'postgres';
import { config as loadEnv } from 'dotenv';
import { embedQuery } from '../src/lib/server/embeddings.js';
import { rerank } from '../src/lib/server/rerank.js';
import { RELEVANCE_FLOOR, CLOSE_MATCH_FLOOR } from '../src/lib/server/search.js';

loadEnv();
const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false });

const SIDE_K = 100;
const DOC_CHARS = 4000;

const queries = {
	good: 'i am looking for a tool that lets me process videos and edit them after',
	good2: 'url to markdown',
	good3: 'i need to deliver a report tomorrow',
	nonsense: 'purple elephant dishwasher xkcd quantum marmalade'
};

for (const [label, q] of Object.entries(queries)) {
	const vec = await embedQuery(q);
	const rows = (await sql`
		WITH q AS (
			SELECT replace(plainto_tsquery('english', ${q})::text, '&', '|')::tsquery AS tsq
		),
		vec_side AS (
			SELECT e.bookmark_id,
				(e.embedding <=> ${`[${vec.join(',')}]`}::vector) AS vec_distance,
				ROW_NUMBER() OVER (ORDER BY e.embedding <=> ${`[${vec.join(',')}]`}::vector) AS vec_rank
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
		SELECT b.title, b.url, b.excerpt, b.tags, a.purpose, c.markdown
		FROM vec_side v
		FULL OUTER JOIN text_side t ON t.bookmark_id = v.bookmark_id
		JOIN te9_dev.bookmarks b ON b.id = coalesce(v.bookmark_id, t.bookmark_id)
		LEFT JOIN te9_dev.bookmark_analysis a ON a.bookmark_id = b.id
		LEFT JOIN te9_dev.bookmark_content c ON c.bookmark_id = b.id
		ORDER BY coalesce(1.0 / (60 + v.vec_rank), 0) + coalesce(1.0 / (60 + t.text_pos_rank), 0) DESC, coalesce(v.vec_rank, 999999) ASC
		LIMIT 50
	`) as { title: string; purpose: string | null; excerpt: string | null; tags: string | null; markdown: string | null }[];

	const docs = rows.map((r) =>
		[r.title, r.purpose, r.excerpt, r.tags, (r.markdown ?? '').slice(0, DOC_CHARS)].filter(Boolean).join(' · ')
	);
	const hits = await rerank(q, docs, docs.length);
	const scores = hits.map((h) => h.score);
	const over = (t: number) => scores.filter((s) => s >= t).length;
	const strong = over(RELEVANCE_FLOOR);
	const close = over(CLOSE_MATCH_FLOOR) - strong;
	console.log(
		`${label.padEnd(9)} top=${scores[0]?.toFixed(2)} p5=${scores[Math.floor(scores.length * 0.05)]?.toFixed(2)} median=${scores[Math.floor(scores.length / 2)]?.toFixed(2)} | strong(≥${RELEVANCE_FLOOR}): ${strong}  close[${CLOSE_MATCH_FLOOR}–${RELEVANCE_FLOOR}): ${close}  ≥0.55: ${over(0.55)}  ≥0.65: ${over(0.65)} (of ${scores.length})`
	);
}
await sql.end();
process.exit(0);
