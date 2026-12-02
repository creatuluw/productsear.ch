// Re-send the CURRENT week's ballot email with freshly signed action links.
// Use after aligning DRUM_APPROVAL_SECRET between local and production so the
// owner's clicks verify. Idempotent — reuses the existing ballot row.
import { config as loadEnv } from 'dotenv';

loadEnv();
process.env.DB_SCHEMA ??= 'te9_dev';

const { db } = await import('../src/lib/server/db/index.js');
const { sql } = await import('drizzle-orm');
const { isoWeekKey } = await import('../src/lib/server/resolve/queries.js');
const { buildBallotHtml, sendResolveEmail } = await import('../src/lib/server/resolve/emails.js');
const { getBallotForWeek } = await import('../src/lib/server/resolve/queries.js');

const week = isoWeekKey();
const ballot = await getBallotForWeek(week);
if (!ballot) {
	console.log(`[resend] no ballot for ${week}`);
	process.exit(1);
}
if (ballot.selectedKey) {
	console.log(`[resend] ballot ${week} is already decided (${ballot.selectedKey}) — not re-sending`);
	process.exit(1);
}

const mail = await sendResolveEmail(`Resolve ballot ${week} — pick this week's problem`, buildBallotHtml(ballot));
console.log(`[resend] ballot ${week}: ${ballot.synopses.length} synopses — sent=${mail.sent} (${mail.reason})`);

const { closeDb } = await import('../src/lib/server/db/index.js');
await closeDb();
