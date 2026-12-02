// TEMP — current shortlist content + validity.
import { config as loadEnv } from 'dotenv';

loadEnv();
process.env.DB_SCHEMA ??= 'te9_dev';
const { db } = await import('../src/lib/server/db/index.js');
const { sql } = await import('drizzle-orm');

const rows = await db.execute(sql`
	SELECT candidates, article_tags, status FROM te9_dev.resolve_posts
	WHERE id = 'b6a535b2-cb86-447d-9195-8c482c734dcf'`);
const r = rows[0] as any;
const c = r.candidates ?? {};
console.log('status:', r.status, '| valid:', c.valid);
for (const p of c.picked) console.log(`PICKED [fit ${p.fit}] ${p.title.slice(0, 70)}`);
for (const a of c.alternates) console.log(`ALT    [fit ${a.fit}] ${a.title.slice(0, 70)}`);
console.log('tags:', JSON.stringify(r.article_tags));
console.log('summary:', (c.summary ?? '').slice(0, 200));

const { closeDb } = await import('../src/lib/server/db/index.js');
await closeDb();
