// Eval harness: run real queries from search_logs through the CURRENT search
// pipeline and measure the hero-promise metrics — strong-match counts,
// close-match band, thin-page rate, latency. Writes a JSON result file plus a
// markdown worksheet for human relevance labeling.
// Usage: npx tsx scripts/eval-search.ts [--limit 40] [--sentence-only]
import postgres from 'postgres';
import { writeFileSync } from 'node:fs';
import { config as loadEnv } from 'dotenv';

loadEnv();
const { hybridSearch } = await import('../src/lib/server/search.js');

const args = process.argv.slice(2);
const limit = Number(args[args.indexOf('--limit') + 1] ?? 40) || 40;
const sentenceOnly = args.includes('--sentence-only');
const words = (q: string) => q.trim().split(/\s+/).length;

const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false });

// most-repeated + most-recent distinct queries, deduped, whitespace-normalized
const rows = (await sql`
	SELECT lower(trim(regexp_replace(query, '\\s+', ' ', 'g'))) AS q, count(*)::int AS n
	FROM te9_dev.search_logs
	WHERE length(trim(query)) BETWEEN 4 AND 200
	GROUP BY q
	ORDER BY n DESC, max(created_at) DESC
	LIMIT ${limit * 4}
`) as { q: string; n: number }[];

const seen = new Set<string>();
const queries: string[] = [];
for (const r of rows) {
	if (seen.has(r.q)) continue;
	seen.add(r.q);
	if (sentenceOnly && words(r.q) < 6) continue;
	queries.push(r.q);
	if (queries.length >= limit) break;
}

console.log(`eval: ${queries.length} queries${sentenceOnly ? ' (sentence-length ≥6 words)' : ''}`);

interface EvalRow {
	query: string;
	strong: number;
	close: number;
	topScore: number | null;
	poolLimited: boolean;
	ms: number;
	topStrong: Array<{ score: number; title: string }>;
	topClose: Array<{ score: number; title: string }>;
}

const results: EvalRow[] = [];
for (const q of queries) {
	const t0 = performance.now();
	try {
		const res = await hybridSearch(q, 1, 20);
		results.push({
			query: q,
			strong: res.total,
			close: res.closeTotal,
			topScore: res.results[0]?.rerankScore ?? null,
			poolLimited: res.poolLimited,
			ms: Math.round(performance.now() - t0),
			topStrong: res.results.slice(0, 5).map((r) => ({ score: r.rerankScore ?? 0, title: r.title })),
			topClose: res.closeResults.slice(0, 5).map((r) => ({ score: r.rerankScore ?? 0, title: r.title }))
		});
		console.log(
			`  ${String(results.length).padStart(3)}  strong=${String(res.total).padStart(3)} close=${String(res.closeTotal).padStart(3)} top=${res.results[0]?.rerankScore?.toFixed(2) ?? '—'}  ${Math.round(performance.now() - t0)}ms  ${q.slice(0, 60)}`
		);
	} catch (e) {
		console.error(`  FAIL ${q}: ${e instanceof Error ? e.message : e}`);
	}
	await new Promise((r) => setTimeout(r, 250));
}
await sql.end();

const pct = (a: number, b: number) => (b === 0 ? '—' : `${Math.round((a / b) * 100)}%`);
const bucket = (pred: (r: EvalRow) => boolean) => results.filter(pred);
const sentence = results.filter((r) => words(r.query) >= 6);
const p = (arr: number[], f: number) =>
	arr.length ? arr.toSorted((a, b) => a - b)[Math.min(arr.length - 1, Math.floor(f * arr.length))] : 0;

const summary = {
	run: new Date().toISOString(),
	model: process.env.RERANK_MODEL ?? '(code default)',
	queries: results.length,
	sentenceQueries: sentence.length,
	all: {
		zeroStrong: pct(bucket((r) => r.strong === 0).length, results.length),
		thin1to2: pct(bucket((r) => r.strong >= 1 && r.strong <= 2).length, results.length),
		withCloseMatches: pct(bucket((r) => r.close > 0).length, results.length),
		medianStrong: p(results.map((r) => r.strong), 0.5),
		p50ms: p(results.map((r) => r.ms), 0.5),
		p95ms: p(results.map((r) => r.ms), 0.95)
	},
	sentence: {
		zeroStrong: pct(sentence.filter((r) => r.strong === 0).length, sentence.length),
		thin1to2: pct(sentence.filter((r) => r.strong >= 1 && r.strong <= 2).length, sentence.length),
		withCloseMatches: pct(sentence.filter((r) => r.close > 0).length, sentence.length),
		medianStrong: p(sentence.map((r) => r.strong), 0.5)
	}
};

const date = summary.run.slice(0, 10);
const jsonPath = `docs/research/eval-search-${date}.json`;
writeFileSync(jsonPath, JSON.stringify({ summary, results }, null, 2));

// labeling worksheet: human marks each top listing relevant / not, per query
const ws: string[] = [
	`# Search eval labeling worksheet — ${date}`,
	'',
	`Model: ${summary.model} · ${results.length} queries. Mark each listing relevant/not-relevant to its query, then compute nDCG@10 over the labeled set.`,
	''
];
for (const r of results) {
	ws.push(`## ${r.query}`, '');
	if (r.topStrong.length === 0 && r.topClose.length === 0) {
		ws.push('_no results_', '');
		continue;
	}
	for (const t of r.topStrong) ws.push(`- [ ] strong ${t.score.toFixed(2)} — ${t.title}`);
	for (const t of r.topClose) ws.push(`- [ ] close  ${t.score.toFixed(2)} — ${t.title}`);
	ws.push('');
}
writeFileSync(`docs/research/eval-labeling-${date}.md`, ws.join('\n'));

console.log('\nsummary:', JSON.stringify(summary, null, 2));
console.log(`wrote ${jsonPath} + eval-labeling-${date}.md`);
process.exit(0);
