// TEMP — dump the current week's ballot synopses.
import { config as loadEnv } from 'dotenv';

loadEnv();
process.env.DB_SCHEMA ??= 'te9_dev';
const { db } = await import('../src/lib/server/db/index.js');
const { sql } = await import('drizzle-orm');

const rows = await db.execute(sql`
	SELECT synopses FROM te9_dev.synopsis_ballots WHERE week = '2026-W49'`);
const b = (rows[0] as any)?.synopses ?? [];
for (const s of b) console.log(`${s.key}) [${s.archetype}] ${s.title}\n   ${s.synopsis.slice(0, 180)}\n   excerpt: ${s.excerpt}\n`);

const { closeDb } = await import('../src/lib/server/db/index.js');
await closeDb();
