// TEMP — dump the reasoning trail of the last selection run.
import { config as loadEnv } from 'dotenv';

loadEnv();
process.env.DB_SCHEMA ??= 'te9_dev';
const { db } = await import('../src/lib/server/db/index.js');
const { sql } = await import('drizzle-orm');

const rows = await db.execute(sql`
	SELECT reasoning_trail, updated_at::text AS updated FROM te9_dev.resolve_posts
	WHERE id = 'b6a535b2-cb86-447d-9195-8c482c734dcf'`);
const trail = (rows[0] as any).reasoning_trail ?? [];
console.log('updated:', rows[0].updated, '| trail steps:', trail.length);
for (const t of trail) console.log(` - ${t.step} | ${t.rationale ?? ''} | hits: ${t.candidates?.length ?? 0}`);

const { closeDb } = await import('../src/lib/server/db/index.js');
await closeDb();
