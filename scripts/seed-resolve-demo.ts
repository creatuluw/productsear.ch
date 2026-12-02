// Seed a DEMO resolve dataset so the soft-launch surface is reviewable:
//   1 published article ("My boss wants a report by the end of tomorrow",
//     real corpus picks for tab 2), 1 draft for the admin surface, a ballot
//     row for the current week (marks the week decided — the scheduler will
//     not auto-email a ballot until next week), and 3 suggestions.
// Idempotent: exits cleanly when the demo slugs already exist.
//   npx tsx scripts/seed-resolve-demo.ts

import { config as loadEnv } from 'dotenv';

loadEnv();
process.env.DB_SCHEMA ??= 'te9_dev';

const { db } = await import('../src/lib/server/db/index.js');
const { sql } = await import('drizzle-orm');

const exists = async (slug: string) => {
	const rows = await db.execute<{ id: string }>(sql`SELECT id::text AS id FROM te9_dev.resolve_posts WHERE slug = ${slug}`);
	return rows.length > 0;
};

// --- 1. published demo article ---
const demoSlug = 'demo-report-by-tomorrow';
if (await exists(demoSlug)) {
	console.log('[seed] published demo post already exists — skipping posts');
} else {
	// real corpus picks via the same hybrid search the pipeline uses — naive
	// keyword ILIKE matching surfaced irrelevant items (fixed 2026-12-02)
	const { hybridSearch } = await import('../src/lib/server/search.js');
	const pickQueries = [
		'ask questions in plain english and get answers from your database',
		'build charts and dashboards from data without coding',
		'turn spreadsheet data into a shareable report fast'
	];
	const seen = new Set<number>();
	const picks: Array<{ id: number; title: string; url: string; domain: string | null; purpose: string | null }> = [];
	for (const q of pickQueries) {
		const res = await hybridSearch(q, 1, 5);
		for (const r of res.results ?? []) {
			if (picks.length >= 3) break;
			if (seen.has(r.id)) continue;
			seen.add(r.id);
		picks.push({ id: r.id, title: r.title, url: r.url, domain: r.domain ?? null, purpose: r.purpose ?? null });
	}

	const specBody = [
		'# SPEC: build tomorrow-morning report',
		'',
		'## Goal',
		'Produce a single-page report answering: [THE QUESTION YOUR BOSS ASKED]. One headline number, three supporting sections, one recommendation.',
		'',
		'## Inputs you need from me',
		'1. Where the data lives (database connection / spreadsheet links / API docs).',
		'2. The exact question and the deadline time.',
		'3. What done looks like (slide, PDF, email body, dashboard link).',
		'4. Audience: who reads it and what they care about.',
		'',
		'## Constraints',
		'- No new paid tools unless nothing free works.',
		'- Every number must be traceable to its source query.',
		'- The report must regenerate when [SOURCE] updates — no one-off hand edits.',
		'',
		'## Step shape',
		'1. Inventory the sources; list what each can and cannot answer.',
		'2. Write the one query (or join) that produces the headline number.',
		'3. Draft the three supporting sections; each gets one chart or one table.',
		'4. Render to the requested format.',
		'5. Add a method footnote: sources, timestamp, caveats.',
		'',
		'## Patterns that help',
		'- Answer-first structure: headline number on top, evidence below.',
		'- A query-per-section pattern: each section maps to exactly one query.',
		'- If sources disagree: show both numbers with a note — never silently pick one.',
		'',
		'## How to adapt',
		'If the data is in spreadsheets, swap step 1 for a column-mapping table. If the audience is executive, cut section count to two and lead with the recommendation. If time is under 2 hours, skip charts entirely — a clean table beats a rushed chart.',
		'',
		'## Reference items from this corpus',
		...picks.map((p) => `- ${p.title}: ${(p.purpose ?? 'reporting tool').slice(0, 120)}`)
	].join('\n');

	const problemIntro = [
		'It always lands at 4pm: "I need that report by tomorrow morning." Not next week — tomorrow. And the data lives in three places, the export button makes CSVs nobody can read, and your meeting runs until six.',
		'This is not a tooling problem first. It is a "the path from data to a shareable answer is too long" problem. Every manual step — the query, the cleanup, the chart, the slide — is a place where tomorrow\'s deadline can slip.',
		'The good news: this exact shape of problem (ad-hoc report, hard deadline, messy sources) is well-trodden. Below are three paths from the collection that shorten that path, and a spec you can hand to any LLM tonight.'
	].join('\n\n');

	const yourTakePrompt = [
		'You are my planning partner. I read a resolve article about "my boss wants a report by the end of tomorrow" and I want to turn it into a spec for MY situation.',
		'',
		'Run a relentless interview, ONE question at a time. After each of my answers: restate what you know in one line, then ask the next question. Lettered options (a/b/c) where possible. Do not move on until I answer. Keep a running glossary of decisions as we go.',
		'',
		'Interview order:',
		'1. My data sources — what systems hold the data, how I access them.',
		'2. My boss\'s actual question — what decision the report informs.',
		'3. The deadline and format — what artifact, by when, delivered how.',
		'4. My constraints — tools I may/may not use, what is already licensed.',
		'5. My expertise — what I can do myself vs what the LLM should draft.',
		'',
		'Article context you should use:',
		'- Problem: a report is due tomorrow morning; data is scattered; the export-and-paste path is too slow.',
		'- Solution paths: [the three collection items above — replace with the ones you read].',
		'- Patterns: answer-first layout, one query per section, show conflicting numbers with a note.',
		'',
		'End state: after the interview, write MY spec — goal, inputs, constraints, step shape, patterns — with my situation and expertise wired in. Then give me the first concrete step I can execute tonight.'
	].join('\n');

	const tabsJson = JSON.stringify({
		problem: {
			intro: problemIntro,
			synopsis: 'A report is due tomorrow morning, the data is scattered, and the usual export-and-paste dance will eat your whole evening. We map the fastest paths from raw data to something your boss can actually read — and write the spec so an LLM can do the boring parts tonight.'
		},
		solutions: {
			intro: 'Three ways to shorten the path from "data somewhere" to "report in your boss\'s inbox". The right one depends on how structured your sources are — but all three share one rule: let the tool handle formatting, you handle the question.',
			items: picks.map((p) => ({
				listing_id: p.id,
				title: p.title,
				url: p.url,
				domain: p.domain,
				note: p.purpose?.slice(0, 220) ?? p.title
			}))
		},
		spec: { body: specBody },
		'your-take': { prompt: yourTakePrompt }
	});

	const trailJson = JSON.stringify([
		{ step: 'skills', rationale: 'drafted with te9-writing + unslop from the skills volume (demo seed: content hand-written in-style)' },
		{ step: 'corpus search: reporting dashboard tool', query: 'reporting dashboard tool', candidates: picks.map((p) => ({ listing_id: p.id, title: p.title })), rationale: `${picks.length} candidates, all carried into tab 2` },
		{ step: 'tab 1 — problem', rationale: 'intro + synopsis drafted in te9 voice' },
		{ step: 'tab 3 — the spec', rationale: 'copy-feedable spec drafted' },
		{ step: 'tab 4 — your take', rationale: 'grilling prompt derived and stored (publish-time)' }
	]);

	const publishedAt = new Date(Date.UTC(2026, 11, 7, 4, 0, 0)); // Monday slot
	const approvedAt = new Date(Date.UTC(2026, 11, 4, 16, 0, 0)); // Friday

	await db.execute(sql`
		INSERT INTO te9_dev.resolve_posts
			(slug, title, archetype, status, tabs, reasoning_trail, reader_sourced, published_at, approved_at, created_at, updated_at)
		VALUES (${demoSlug}, ${'My boss wants a report by the end of tomorrow'}, ${'dev-tool'}, ${'published'}, ${tabsJson}::jsonb, ${trailJson}::jsonb, ${false}, ${publishedAt.toISOString()}::timestamptz, ${approvedAt.toISOString()}::timestamptz, now() - interval '4 days', now() - interval '4 days')
		ON CONFLICT (slug) DO NOTHING`);
	console.log('[seed] published demo post inserted');
}

// --- 2. draft demo post (admin surface) ---
const draftSlug = 'demo-agent-returns-false-info';
if (!(await exists(draftSlug))) {
	const draftTabs = JSON.stringify({
		problem: {
			intro: 'The agent sounds confident. That is the problem — it answers with authority, cites row counts that do not exist, and the team only catches it when a customer does.\n\nHallucinated database answers are rarely a model problem. They are a grounding problem: the agent is guessing about schema, freshness, or access it does not actually have.',
			synopsis: 'Your agent cites rows that are not there and numbers that are stale. We trace where the grounding breaks — schema, permissions, freshness — and map the fixes, from validation layers to retrieval patterns.'
		},
		solutions: { intro: '', items: [] },
		spec: { body: '' },
		'your-take': { prompt: '' }
	});
	const draftTrail = JSON.stringify([
		{ step: 'skills', rationale: 'demo seed draft — pipeline would fill tabs 1-4 here' },
		{ step: 'corpus search: llm database grounding validation', query: 'llm database grounding validation', candidates: [{ listing_id: 0, title: '(demo trail — run the pipeline to fill)' }], rationale: 'demo seed' }
	]);
	await db.execute(sql`
		INSERT INTO te9_dev.resolve_posts
			(slug, title, archetype, status, tabs, reasoning_trail, reader_sourced, created_at, updated_at)
		VALUES (${draftSlug}, ${'Our agent is returning false information from the database'}, ${'ai-coding-agent'}, ${'draft'}, ${draftTabs}::jsonb, ${draftTrail}::jsonb, ${false}, now(), now())
		ON CONFLICT (slug) DO NOTHING`);
	console.log('[seed] draft demo post inserted');
}

// --- 3. this week's ballot (decided) — suppresses the auto-ballot email ---
const weekRows = await db.execute<{ week: string }>(sql`SELECT to_char(now(), 'YYYY-"W"IW') AS week`);
const week = weekRows[0]?.week ?? '2026-W49';
const ballotRows = await db.execute<{ id: string }>(sql`SELECT id::text AS id FROM te9_dev.synopsis_ballots WHERE week = ${week}`);
if (ballotRows.length === 0) {
	const postRows = await db.execute<{ id: string }>(sql`SELECT id::text AS id FROM te9_dev.resolve_posts WHERE slug = ${demoSlug}`);
	const ballotJson = JSON.stringify([
		{ key: 'a', title: 'My boss wants a report by the end of tomorrow', synopsis: 'Demo seed — the published article.', archetype: 'dev-tool', source: 'corpus' },
		{ key: 'b', title: 'Our agent is returning false information from the database', synopsis: 'Demo seed — currently a draft on the admin surface.', archetype: 'ai-coding-agent', source: 'corpus' },
		{ key: 'c', title: 'Our dev process is still slow', synopsis: 'Demo seed — a future candidate.', archetype: 'devops-deploy', source: 'corpus' }
	]);
	await db.execute(sql`
		INSERT INTO te9_dev.synopsis_ballots (week, synopses, selected_key, selected_at, post_id)
		VALUES (${week}, ${ballotJson}::jsonb, ${'a'}, now(), ${postRows[0]?.id ?? null})`);
	console.log(`[seed] ballot ${week} inserted (decided — suppresses the auto-ballot email this week)`);
} else {
	console.log('[seed] ballot for this week already exists');
}

// --- 4. suggestions ---
const sugCount = await db.execute<{ n: number }>(sql`SELECT count(*)::int AS n FROM te9_dev.article_suggestions`);
if ((sugCount[0]?.n ?? 0) === 0) {
	await db.execute(sql`
		INSERT INTO te9_dev.article_suggestions (kind, body, archetype, status) VALUES
		('solution', 'For the report deadline: a nightly materialized view refreshes the headline number, so the morning report is one query, not a scramble.', 'dev-tool', 'approved'),
		('future_problem', 'Our on-call rotation keeps paging for issues that were already fixed an hour ago — alert routing needs a resolve article.', 'devops-deploy', 'approved'),
		('future_problem', 'Migrations take down our staging environment every sprint — how do teams rehearse them?', 'devops-deploy', 'pending')`);
	console.log('[seed] 3 demo suggestions inserted (2 approved, 1 pending)');
}

const { closeDb } = await import('../src/lib/server/db/index.js');
await closeDb();
console.log('[seed] resolve demo data ready');
