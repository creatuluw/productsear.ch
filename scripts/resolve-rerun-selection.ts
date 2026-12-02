// Re-run the selection funnel for a stuck shortlist post (empty picks from
// the first live run). Usage: npx tsx scripts/resolve-rerun-selection.ts
import { config as loadEnv } from 'dotenv';

loadEnv();
process.env.DB_SCHEMA ??= 'te9_dev';

const { db } = await import('../src/lib/server/db/index.js');
const { sql } = await import('drizzle-orm');
const { setPostStatus } = await import('../src/lib/server/resolve/queries.js');
const { runSelection } = await import('../src/lib/server/resolve/pipeline.js');

const rows = await db.execute<{ id: string; title: string }>(sql`
	SELECT id::text AS id, title FROM te9_dev.resolve_posts
	WHERE status IN ('shortlisting', 'shortlist') ORDER BY created_at DESC`);
if (rows.length === 0) {
	console.log('[rerun] no posts in selection state');
	process.exit(0);
}
for (const r of rows) {
	console.log(`[rerun] re-selecting: ${r.title} (${r.id})`);
	await setPostStatus(r.id, 'shortlisting');
	const ok = await runSelection(r.id);
	console.log(`[rerun] ${r.id}: ${ok ? 'shortlist rebuilt + email sent' : 'failed'}`);
}

const { closeDb } = await import('../src/lib/server/db/index.js');
await closeDb();
