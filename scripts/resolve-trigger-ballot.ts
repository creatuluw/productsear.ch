// Trigger the REAL weekly resolve ballot: removes the seeded demo ballot for
// the current week, then runs the ballot stage for real (reader-sourced
// candidates from approved suggestions + LLM corpus top-up) and emails the
// 5 synopses to the owner.
import { config as loadEnv } from 'dotenv';

loadEnv();
process.env.DB_SCHEMA ??= 'te9_dev';

const { db } = await import('../src/lib/server/db/index.js');
const { sql } = await import('drizzle-orm');
const { isoWeekKey } = await import('../src/lib/server/resolve/queries.js');
const { ensureWeeklyBallot } = await import('../src/lib/server/resolve/pipeline.js');

const week = isoWeekKey();
const seeded = await db.execute<{ id: string }>(sql`
	SELECT id::text AS id FROM te9_dev.synopsis_ballots
	WHERE week = ${week} AND selected_key = 'a'`);
if (seeded.length > 0) {
	await db.execute(sql`DELETE FROM te9_dev.synopsis_ballots WHERE week = ${week} AND selected_key = 'a'`);
	console.log(`[trigger] removed the seeded demo ballot for ${week}`);
} else {
	console.log(`[trigger] no seeded ballot for ${week}`);
}

const res = await ensureWeeklyBallot();
console.log(`[trigger] ballot ${res.ballotWeek}: sent=${res.sent} — ${res.reason}`);

const { closeDb } = await import('../src/lib/server/db/index.js');
await closeDb();
