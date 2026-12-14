// Gauntlet gap-fill ROUND 2: canonical listings for categories still failing
// after round 1 (66 failing queries, mostly tail/mid-band gaps). Same shape and
// flow as round 1 — retrieval-optimized analysis fields included.
//   Dry run: npx tsx scripts/gauntlet-gapfill2.ts --dry-run
//   Insert:  npx tsx scripts/gauntlet-gapfill2.ts --commit
import postgres from 'postgres';
import { config as loadEnv } from 'dotenv';
import { BATCH_A } from './gapfill2-batch-a';
import { BATCH_B } from './gapfill2-batch-b';
import { BATCH_C } from './gapfill2-batch-c';
import type { Listing } from './gauntlet-gapfill2-types';

loadEnv();
const commit = process.argv.includes('--commit');
const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false });

const LISTINGS: Listing[] = [...BATCH_A, ...BATCH_B, ...BATCH_C];

const existing = await sql`SELECT url FROM te9_dev.bookmarks WHERE url IN ${sql(LISTINGS.map((l) => l.url))}`;
const existingUrls = new Set(existing.map((r: any) => r.url));
const todo = LISTINGS.filter((l) => !existingUrls.has(l.url));
console.log(`batch A: ${BATCH_A.length}, B: ${BATCH_B.length}, C: ${BATCH_C.length}; already present: ${LISTINGS.length - todo.length}; to insert: ${todo.length}`);
if (!commit) {
	for (const l of todo.slice(0, 5)) console.log(`  ${l.title}`);
	await sql.end();
	process.exit(0);
}

let n = 0;
for (const l of todo) {
	const seqRow = await sql`SELECT nextval('te9_dev.bookmarks_id_seq') AS v`;
	const raindropId = -(900000 + Number(seqRow[0].v));
	const inserted = await sql.begin(async (tx) => {
		const [bm] = await tx`
			INSERT INTO te9_dev.bookmarks (raindrop_id, title, url, excerpt, domain, type, raindrop_created_at)
			VALUES (${raindropId}, ${l.title}, ${l.url}, ${l.excerpt}, ${l.domain}, 'link', now())
			RETURNING id`;
		await tx`
			INSERT INTO te9_dev.bookmark_analysis (bookmark_id, purpose, how_to_use, when_to_use, tags, category, relevance, analyzed_at)
			VALUES (${bm.id}, ${l.purpose}, ${l.howToUse}, ${l.whenToUse}, ${l.tags}, ${l.category}, ${l.relevance}, now())`;
		await tx`
			INSERT INTO te9_dev.bookmark_content (bookmark_id, markdown)
			VALUES (${bm.id}, ${'# ' + l.title + '\n\n' + l.purpose + '\n\n## How to use\n' + l.howToUse + '\n\n## When to use\n' + l.whenToUse})`;
		return bm.id as number;
	});
	n++;
	console.log(`inserted #${inserted} ${l.title}`);
}
console.log(`DONE — inserted ${n} listings. Now run: npx tsx scripts/embed-bookmarks.ts`);
await sql.end();
