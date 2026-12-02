// Regenerate the current week's ballot in the new 3-candidate expanded format
// and email it. Removes the old-format undecided ballot first.
import { config as loadEnv } from 'dotenv';

loadEnv();
process.env.DB_SCHEMA ??= 'te9_dev';

const { db } = await import('../src/lib/server/db/index.js');
const { sql } = await import('drizzle-orm');
const { isoWeekKey, getBallotForWeek } = await import('../src/lib/server/resolve/queries.js');
const { ensureWeeklyBallot } = await import('../src/lib/server/resolve/pipeline.js');

const week = isoWeekKey();
const old = await getBallotForWeek(week);
if (old && !old.selectedKey) {
	// backup the old-format row before removing it
	await db.execute(sql`
		CREATE TABLE IF NOT EXISTS te9_dev.resolve_ballots_backup AS
		SELECT * FROM te9_dev.synopsis_ballots WITH NO DATA`);
	await db.execute(sql`
		INSERT INTO te9_dev.resolve_ballots_backup SELECT * FROM te9_dev.synopsis_ballots WHERE week = ${week} ON CONFLICT DO NOTHING`);
	await db.execute(sql`DELETE FROM te9_dev.synopsis_ballots WHERE week = ${week}`);
	console.log(`[regen] removed old-format ballot ${week} (backed up to resolve_ballots_backup)`);
} else if (old?.selectedKey) {
	console.log(`[regen] ballot ${week} already decided — aborting`);
	process.exit(1);
}

const res = await ensureWeeklyBallot();
console.log(`[regen] ballot ${res.ballotWeek}: sent=${res.sent} — ${res.reason}`);

const fresh = await getBallotForWeek(res.ballotWeek);
if (fresh) {
	console.log(`[regen] ballot content:`);
	for (const s of fresh.synopses) {
		console.log(`  ${s.key}) [${s.source}] ${s.title}`);
		console.log(`     synopsis: ${s.synopsis}`);
		if (s.excerpt) console.log(`     excerpt: ${s.excerpt}`);
	}
}

const { closeDb } = await import('../src/lib/server/db/index.js');
await closeDb();
