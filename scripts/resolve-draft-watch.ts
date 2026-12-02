// Background worker: retry the resolve draft until the providers recover and a
// full draft lands (all 4 tabs populated + draft-ready email sent). Then stop.
// The owner's approval gate follows normally.
import { config as loadEnv } from 'dotenv';

loadEnv();
process.env.DB_SCHEMA ??= 'te9_dev';
process.env.SKILLS_DIR = 'E:/skills.te9.dev';

const { db } = await import('../src/lib/server/db/index.js');
const { sql } = await import('drizzle-orm');
const { draftArticle } = await import('../src/lib/server/resolve/pipeline.js');
const { getPostById, setPostStatus } = await import('../src/lib/server/resolve/queries.js');

const id = 'b6a535b2-cb86-447d-9195-8c482c734dcf';
const MAX_MINUTES = 75;
const t0 = Date.now();

while (Date.now() - t0 < MAX_MINUTES * 60_000) {
	await setPostStatus(id, 'shortlist');
	const post = await getPostById(id);
	if (post?.status === 'draft') {
		const t = post.tabs ?? {};
		const full = (t.problem?.intro?.length ?? 0) > 200 && (t.solutions?.items?.length ?? 0) > 0 && (t.spec?.body?.length ?? 0) > 400 && (t['your-take']?.prompt?.length ?? 0) > 400;
		if (full) {
			console.log(`[bg] FULL DRAFT LANDED at ${new Date().toISOString()} — intro ${t.problem?.intro?.length}, spec ${t.spec?.body?.length}, take ${t['your-take']?.prompt?.length} chars; draft-ready email sent. Owner approval gate follows.`);
			break;
		}
	}
	console.log(`[${new Date().toISOString()}] providers still degraded — retrying in 5 min`);
	await new Promise((r) => setTimeout(r, 5 * 60_000));
	await draftArticle(id).catch((e) => console.error('[bg] draft attempt error:', String(e).slice(0, 120)));
}

const { closeDb } = await import('../src/lib/server/db/index.js');
await closeDb();
console.log('[bg] retry loop finished');
