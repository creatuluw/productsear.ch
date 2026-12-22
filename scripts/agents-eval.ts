/**
 * Agent-harness gauntlet eval: per canonical listing, trace which pipeline stage
 * fails for each query. Run: npx tsx scripts/agents-eval.ts
 */
import 'dotenv/config';
import postgres from 'postgres';
import { embedQuery } from '../src/lib/server/embeddings.js';
import { rerankWithBaseline } from '../src/lib/server/rerank.js';

const sql = postgres(process.env.DATABASE_URL!, { max: 3, prepare: false });

// Canonical, hand-verified agent-harness / coding-agent listings
const CANONICAL: { label: string; url: string }[] = [
  { label: 'apache/maka', url: 'github.com/apache/maka' },
  { label: 'zot.sh', url: 'zot.sh' },
  { label: 'deepseek-harness', url: 'github.com/deepseek-ai/deepseek-harness' },
  { label: 'langchain deepagents', url: 'github.com/langchain-ai/deepagents' },
  { label: 'cline', url: 'github.com/cline/cline' },
  { label: 'charmbracelet crush', url: 'github.com/charmbracelet/crush' },
  { label: 'gptme', url: 'github.com/gptme/gptme' },
  { label: 'oh-my-pi', url: 'github.com/can1357/oh-my-pi' },
  { label: 'kimi-cli', url: 'github.com/MoonshotAI/kimi-cli' },
  { label: 'mistral-vibe', url: 'github.com/mistralai/mistral-vibe' },
  { label: 'google agents-cli', url: 'github.com/google/agents-cli' },
  { label: 'Unharnessed', url: 'github.com/unharnessed-agent/Unharnessed' },
  { label: 'flueframework', url: 'flueframework.com' },
  { label: 'strands harness-sdk', url: 'github.com/strands-agents/harness-sdk' },
  { label: 'trueforge', url: 'github.com/truefoundry/trueforge' },
  { label: 'octomind', url: 'github.com/Muvon/octomind' },
  { label: 'aider', url: 'aider.chat' },
  { label: 'openhands', url: 'github.com/All-Hands-AI/OpenHands' },
  { label: 'goose', url: 'github.com/block/goose' },
  { label: 'opencode', url: 'github.com/sst/opencode' },
];

const POOL = Number(process.argv[2] ?? '100');

const QUERIES = [
  'coding agent harness', 'agent harness', 'AI coding agent', 'autonomous coding agent',
  'agent framework', 'CLI agent for coding', 'maka apache coding agent',
  'LLM agent terminal tool', 'tools for building coding agents', 'agent orchestration framework'
];

// Fetch canonical rows + their search doc once
const canon = await sql`
  SELECT b.id, b.url, b.title, b.excerpt, b.tags,
    a.purpose, a.category, a.when_to_use, a.how_to_use, a.relevance, c.markdown,
    (e.bookmark_id IS NOT NULL) AS embedded
  FROM te9_dev.bookmarks b
  LEFT JOIN te9_dev.bookmark_analysis a ON a.bookmark_id = b.id
  LEFT JOIN te9_dev.bookmark_content c ON c.bookmark_id = b.id
  LEFT JOIN te9_dev.bookmark_embeddings e ON e.bookmark_id = b.id
`;
const findCanon = (url: string) =>
  canon.find((r: any) => r.url.replace(/[?#].*$/, '').toLowerCase().includes(url));

function rerankText(r: any): string {
  return [r.title, r.category, r.purpose, r.when_to_use, r.how_to_use, r.relevance, r.excerpt, r.tags, (r.markdown ?? '').slice(0, 4000)]
    .filter(Boolean).join(' Â· ');
}

for (const q of QUERIES) {
  const queryVec = await embedQuery(q);
  const rows = (await sql`
    WITH q AS (
      SELECT replace(plainto_tsquery('english', ${q})::text, '&', '|')::tsquery AS tsq
    ),
    vec_side AS (
      SELECT e.bookmark_id,
        (e.embedding <=> ${`[${queryVec.join(',')}]`}::vector) AS vec_distance,
        ROW_NUMBER() OVER (ORDER BY e.embedding <=> ${`[${queryVec.join(',')}]`}::vector) AS vec_rank
      FROM te9_dev.bookmark_embeddings e
      ORDER BY vec_distance
      LIMIT ${POOL}
    ),
    text_side AS (
      SELECT e.bookmark_id,
        ts_rank(e.search_tsv, q.tsq) AS text_rank_value,
        ROW_NUMBER() OVER (ORDER BY ts_rank(e.search_tsv, q.tsq) DESC) AS text_pos_rank
      FROM te9_dev.bookmark_embeddings e CROSS JOIN q
      WHERE e.search_tsv @@ q.tsq
      ORDER BY text_rank_value DESC
      LIMIT ${POOL}
    )
    SELECT coalesce(v.bookmark_id, t.bookmark_id) AS bookmark_id,
      b.title, b.url, b.domain, b.excerpt, b.tags,
      a.purpose, a.category, a.when_to_use, a.how_to_use, a.relevance, c.markdown,
      v.vec_distance, t.text_rank_value AS text_rank,
      coalesce(1.0 / (60 + v.vec_rank), 0) + coalesce(1.0 / (60 + t.text_pos_rank), 0) AS rrf
    FROM vec_side v
    FULL OUTER JOIN text_side t ON t.bookmark_id = v.bookmark_id
    JOIN te9_dev.bookmarks b ON b.id = coalesce(v.bookmark_id, t.bookmark_id)
    LEFT JOIN te9_dev.bookmark_analysis a ON a.bookmark_id = b.id
    LEFT JOIN te9_dev.bookmark_content c ON c.bookmark_id = b.id
    ORDER BY rrf DESC, coalesce(v.vec_rank, 999999) ASC
    LIMIT ${POOL}
  `) as any[];

  // dedupe check
  const norm = (u: string) => u.replace(/[?#].*$/, '').toLowerCase();
  const seen = new Set<string>();
  let dupCount = 0;
  for (const r of rows) { if (seen.has(norm(r.url))) dupCount++; else seen.add(norm(r.url)); }

  const { hits, baseline } = await rerankWithBaseline(q, rows.map(rerankText), rows.length);
  const strongCount = hits.filter((h: any) => h.score >= 0.45 && h.score - baseline >= 0.10).length;

  console.log(`\n=== "${q}" â€” pool ${rows.length}, dups-in-pool ${dupCount}, strong ${strongCount}, baseline ${baseline.toFixed(3)}`);

  for (const c of CANONICAL) {
    const row = findCanon(c.url);
    if (!row) { console.log(`  ${c.label}: NOT IN CORPUS`); continue; }
    if (!row.embedded) { console.log(`  ${c.label}: NOT EMBEDDED (corpus id ${row.id})`); continue; }
    const idx = rows.findIndex((r) => r.url.replace(/[?#].*$/, '') === row.url.replace(/[?#].*$/, ''));
    if (idx === -1) { console.log(`  ${c.label}: MISSED POOL (rrf rank >100)`); continue; }
    const h = hits.find((x: any) => x.index === idx);
    const score = h?.score ?? -1;
    const rank = hits.findIndex((x: any) => x.index === idx) + 1;
    const strong = score >= 0.45 && score - baseline >= 0.10;
    console.log(`  ${c.label}: pool#${idx + 1} rerank#${rank} score=${score.toFixed(3)} margin=${(score - baseline).toFixed(3)} ${strong ? 'STRONG' : score >= 0.45 ? 'gated' : 'below-floor'}`);
  }
}

await sql.end();

