// Resolve — DB access for resolve_posts / synopsis_ballots / article_events /
// article_suggestions / resolve_digest_log. Raw schema-qualified SQL via
// db.execute, mirroring the feed subsystem's conventions (relative imports:
// also imported by tsx scripts).

import { sql } from 'drizzle-orm';
import { db } from '../db';
import type {
	ArticleMetrics,
	ArticleSuggestion,
	PostStatus,
	ReasoningEntry,
	ResolvePost,
	ResolveTabs,
	SuggestionKind,
	CandidateSet,
	SuggestionStatus,
	SynopsisBallot,
	SynopsisOption
} from './types';

const POST_SELECT = sql`
	SELECT id::text AS id, slug, title, archetype, status, tabs, reasoning_trail, candidates, article_tags,
	       reader_sourced, source_suggestion_id::text AS source_suggestion_id,
	       publish_at::text AS publish_at, approved_at::text AS approved_at,
	       published_at::text AS published_at, created_at::text AS created_at`;

function mapPost(r: {
	id: string;
	slug: string;
	title: string;
	archetype: string;
	status: string;
	tabs: unknown;
	reasoning_trail: unknown;
	candidates: unknown;
	article_tags: unknown;
	reader_sourced: boolean;
	source_suggestion_id: string | null;
	publish_at: string | null;
	approved_at: string | null;
	published_at: string | null;
	created_at: string;
}): ResolvePost {
	return {
		id: r.id,
		slug: r.slug,
		title: r.title,
		archetype: r.archetype,
		status: r.status as PostStatus,
		tabs: (r.tabs ?? {}) as Partial<ResolveTabs>,
		reasoningTrail: (r.reasoning_trail ?? []) as ReasoningEntry[],
		candidates: (r.candidates && Object.keys(r.candidates as object).length > 0 ? r.candidates : null) as CandidateSet | null,
		articleTags: Array.isArray(r.article_tags) ? (r.article_tags as string[]) : [],
		readerSourced: r.reader_sourced,
		sourceSuggestionId: r.source_suggestion_id,
		publishAt: r.publish_at,
		approvedAt: r.approved_at,
		publishedAt: r.published_at,
		createdAt: r.created_at
	};
}

/** Lazy publish: approved posts whose Monday slot has arrived go live. Called
 * on public loads and by the scheduler — cheap, idempotent. */
export async function publishDuePosts(): Promise<number> {
	const rows = await db.execute<{ id: string }>(sql`
		UPDATE te9_dev.resolve_posts
		SET status = 'published', published_at = now(), updated_at = now()
		WHERE status = 'approved' AND publish_at IS NOT NULL AND publish_at <= now()
		RETURNING id::text AS id`);
	return rows.length;
}

/** Published stream for the /resolve hub — newest first. */
export async function listPublishedPosts(limit = 50): Promise<ResolvePost[]> {
	await publishDuePosts();
	const rows = await db.execute<Parameters<typeof mapPost>[0]>(
		sql`${POST_SELECT} FROM te9_dev.resolve_posts
			WHERE status = 'published'
			ORDER BY published_at DESC NULLS LAST, created_at DESC
			LIMIT ${limit}`
	);
	return rows.map(mapPost);
}

export async function getPublishedPostBySlug(slug: string): Promise<ResolvePost | null> {
	const rows = await db.execute<Parameters<typeof mapPost>[0]>(
		sql`${POST_SELECT} FROM te9_dev.resolve_posts WHERE slug = ${slug} AND status = 'published'`
	);
	return rows[0] ? mapPost(rows[0]) : null;
}

export async function getPostById(id: string): Promise<ResolvePost | null> {
	const rows = await db.execute<Parameters<typeof mapPost>[0]>(
		sql`${POST_SELECT} FROM te9_dev.resolve_posts WHERE id = ${id}`
	);
	return rows[0] ? mapPost(rows[0]) : null;
}

/** Admin queue: everything not rejected/released, newest first. */
export async function listPostsByStatus(status: PostStatus[]): Promise<ResolvePost[]> {
	const rows = await db.execute<Parameters<typeof mapPost>[0]>(
		sql`${POST_SELECT} FROM te9_dev.resolve_posts
			WHERE status = ANY(${sql.raw(`ARRAY[${status.map((s) => `'${s}'`).join(',')}]::text[]`)})
			ORDER BY created_at DESC`
	);
	return rows.map(mapPost);
}

export interface InsertPostInput {
	slug: string;
	title: string;
	archetype: string;
	readerSourced?: boolean;
	sourceSuggestionId?: string | null;
}

export async function insertPost(input: InsertPostInput): Promise<ResolvePost> {
	const rows = await db.execute<Parameters<typeof mapPost>[0]>(sql`
		INSERT INTO te9_dev.resolve_posts (slug, title, archetype, reader_sourced, source_suggestion_id)
		VALUES (${input.slug}, ${input.title}, ${input.archetype}, ${input.readerSourced ?? false}, ${input.sourceSuggestionId ?? null})
		RETURNING id::text AS id, slug, title, archetype, status, tabs, reasoning_trail, candidates, article_tags,
		          reader_sourced, source_suggestion_id::text AS source_suggestion_id,
		          publish_at::text AS publish_at, approved_at::text AS approved_at,
		          published_at::text AS published_at, created_at::text AS created_at`);
	return mapPost(rows[0]);
}

export async function updatePostDraft(
	id: string,
	patch: {
		title?: string;
		tabs?: Partial<ResolveTabs>;
		reasoningTrail?: ReasoningEntry[];
		archetype?: string;
	}
): Promise<void> {
	await db.execute(sql`
		UPDATE te9_dev.resolve_posts SET
			title = ${patch.title ?? sql`title`},
			archetype = ${patch.archetype ?? sql`archetype`},
			tabs = ${patch.tabs ? JSON.stringify(patch.tabs) : sql`tabs`}::jsonb,
			reasoning_trail = ${patch.reasoningTrail ? JSON.stringify(patch.reasoningTrail) : sql`reasoning_trail`}::jsonb,
			updated_at = now()
		WHERE id = ${id} AND status IN ('drafting', 'draft', 'shortlist')`);
}

/** status transitions; approving stamps approved_at + schedules the Monday slot. */
export async function approvePost(id: string, publishAt: Date): Promise<void> {
	await db.execute(sql`
		UPDATE te9_dev.resolve_posts
		SET status = 'approved', approved_at = now(), publish_at = ${publishAt.toISOString()}::timestamptz, updated_at = now()
		WHERE id = ${id} AND status IN ('draft', 'drafting', 'shortlist')`);
}

/** Store the selection funnel's output (frame + picks + alternates + trail). */
export async function updatePostCandidates(
	id: string,
	candidates: CandidateSet,
	trail: ReasoningEntry[],
	articleTags?: string[]
): Promise<void> {
	const tagsJson = JSON.stringify(articleTags ?? []);
	await db.execute(sql`
		UPDATE te9_dev.resolve_posts
		SET candidates = ${JSON.stringify(candidates)}::jsonb,
		    article_tags = COALESCE((SELECT array_agg(value) FROM jsonb_array_elements_text(${tagsJson}::jsonb)), '{}'),
		    reasoning_trail = ${JSON.stringify(trail)}::jsonb,
		    updated_at = now()
		WHERE id = ${id}`);
}

export async function setPostStatus(id: string, status: PostStatus): Promise<void> {
	if (status === 'published') {
		await db.execute(sql`
			UPDATE te9_dev.resolve_posts
			SET status = 'published', published_at = now(), updated_at = now() WHERE id = ${id}`);
	} else {
		await db.execute(sql`
			UPDATE te9_dev.resolve_posts SET status = ${status}, updated_at = now() WHERE id = ${id}`);
	}
}

export async function deletePost(id: string): Promise<void> {
	await db.execute(sql`DELETE FROM te9_dev.resolve_posts WHERE id = ${id}`);
}

// --- ballots ---

function mapBallot(r: {
	id: string;
	week: string;
	synopses: unknown;
	selected_key: string | null;
	selected_at: string | null;
	post_id: string | null;
	created_at: string;
}): SynopsisBallot {
	return {
		id: r.id,
		week: r.week,
		synopses: (r.synopses ?? []) as SynopsisOption[],
		selectedKey: r.selected_key,
		selectedAt: r.selected_at,
		postId: r.post_id,
		createdAt: r.created_at
	};
}

/** ISO week key, e.g. 2026-W49 — the ballot + digest dedupe key. */
export function isoWeekKey(d = new Date()): string {
	const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
	const dayNum = date.getUTCDay() || 7;
	date.setUTCDate(date.getUTCDate() + 4 - dayNum);
	const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
	const week = Math.ceil(((date.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
	return `${date.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export async function getBallotForWeek(week: string): Promise<SynopsisBallot | null> {
	const rows = await db.execute<{
		id: string;
		week: string;
		synopses: unknown;
		selected_key: string | null;
		selected_at: string | null;
		post_id: string | null;
		created_at: string;
	}>(sql`
		SELECT id::text AS id, week, synopses, selected_key, selected_at::text AS selected_at,
		       post_id::text AS post_id, created_at::text AS created_at
		FROM te9_dev.synopsis_ballots WHERE week = ${week}`);
	return rows[0] ? mapBallot(rows[0]) : null;
}

/** Force path: replace an existing (undecided) ballot's synopses. */
export async function updateBallotSynopses(ballotId: string, synopses: SynopsisOption[]): Promise<SynopsisBallot> {
	const rows = await db.execute<{
		id: string;
		week: string;
		synopses: unknown;
		selected_key: string | null;
		selected_at: string | null;
		post_id: string | null;
		created_at: string;
	}>(sql`
		UPDATE te9_dev.synopsis_ballots SET synopses = ${JSON.stringify(synopses)}::jsonb
		WHERE id = ${ballotId}
		RETURNING id::text AS id, week, synopses, selected_key, selected_at::text AS selected_at,
		          post_id::text AS post_id, created_at::text AS created_at`);
	return mapBallot(rows[0]);
}

export async function insertBallot(week: string, synopses: SynopsisOption[]): Promise<SynopsisBallot> {
	const rows = await db.execute<{
		id: string;
		week: string;
		synopses: unknown;
		selected_key: string | null;
		selected_at: string | null;
		post_id: string | null;
		created_at: string;
	}>(sql`
		INSERT INTO te9_dev.synopsis_ballots (week, synopses)
		VALUES (${week}, ${JSON.stringify(synopses)}::jsonb)
		RETURNING id::text AS id, week, synopses, selected_key, selected_at::text AS selected_at,
		          post_id::text AS post_id, created_at::text AS created_at`);
	return mapBallot(rows[0]);
}

export async function selectSynopsis(ballotId: string, key: string, postId: string): Promise<void> {
	await db.execute(sql`
		UPDATE te9_dev.synopsis_ballots
		SET selected_key = ${key}, selected_at = now(), post_id = ${postId}
		WHERE id = ${ballotId}`);
}

/** Latest ballot regardless of week — the admin console shows current state. */
export async function getLatestBallot(): Promise<SynopsisBallot | null> {
	const rows = await db.execute<{
		id: string;
		week: string;
		synopses: unknown;
		selected_key: string | null;
		selected_at: string | null;
		post_id: string | null;
		created_at: string;
	}>(sql`
		SELECT id::text AS id, week, synopses, selected_key, selected_at::text AS selected_at,
		       post_id::text AS post_id, created_at::text AS created_at
		FROM te9_dev.synopsis_ballots ORDER BY created_at DESC LIMIT 1`);
	return rows[0] ? mapBallot(rows[0]) : null;
}

// --- suggestions ---

function mapSuggestion(r: {
	id: string;
	kind: string;
	body: string;
	archetype: string | null;
	status: string;
	post_id: string | null;
	created_at: string;
}): ArticleSuggestion {
	return {
		id: r.id,
		kind: r.kind as SuggestionKind,
		body: r.body,
		archetype: r.archetype,
		status: r.status as SuggestionStatus,
		postId: r.post_id,
		createdAt: r.created_at
	};
}

export async function insertSuggestion(input: {
	kind: SuggestionKind;
	body: string;
	archetype: string | null;
	ipHash: string | null;
}): Promise<ArticleSuggestion> {
	const rows = await db.execute<Parameters<typeof mapSuggestion>[0]>(sql`
		INSERT INTO te9_dev.article_suggestions (kind, body, archetype, ip_hash)
		VALUES (${input.kind}, ${input.body}, ${input.archetype}, ${input.ipHash})
		RETURNING id::text AS id, kind, body, archetype, status,
		          post_id::text AS post_id, created_at::text AS created_at`);
	return mapSuggestion(rows[0]);
}

export async function listSuggestionsByStatus(status: SuggestionStatus[], limit = 100): Promise<ArticleSuggestion[]> {
	const rows = await db.execute<Parameters<typeof mapSuggestion>[0]>(
		sql`SELECT id::text AS id, kind, body, archetype, status, post_id::text AS post_id,
		       created_at::text AS created_at
			FROM te9_dev.article_suggestions
			WHERE status = ANY(${sql.raw(`ARRAY[${status.map((s) => `'${s}'`).join(',')}]::text[]`)})
			ORDER BY created_at DESC LIMIT ${limit}`
	);
	return rows.map(mapSuggestion);
}

export async function setSuggestionStatus(id: string, status: SuggestionStatus): Promise<void> {
	await db.execute(sql`UPDATE te9_dev.article_suggestions SET status = ${status} WHERE id = ${id}`);
}

/** Rate-limit probe: submissions from one ip_hash in the trailing hour. */
export async function recentSuggestionCount(ipHash: string): Promise<number> {
	const rows = await db.execute<{ n: number }>(sql`
		SELECT count(*)::int AS n FROM te9_dev.article_suggestions
		WHERE ip_hash = ${ipHash} AND created_at >= now() - interval '1 hour'`);
	return rows[0]?.n ?? 0;
}

/** Approved, not-yet-used suggestions — the ballot's reader-sourced candidates. */
export async function listApprovedSuggestionsForBallot(): Promise<ArticleSuggestion[]> {
	return listSuggestionsByStatus(['approved']);
}

/** Past article titles (for ballot dedupe + "no repeats"). */
export async function listPastPostTitles(limit = 50): Promise<string[]> {
	const rows = await db.execute<{ title: string }>(
		sql`SELECT title FROM te9_dev.resolve_posts WHERE status IN ('approved', 'published') ORDER BY created_at DESC LIMIT ${limit}`
	);
	return rows.map((r) => r.title);
}

// --- analytics ---

export async function insertEvents(
	events: Array<{ postId: string; type: string; tab: string | null; value: number | null; anonId: string | null }>
): Promise<void> {
	if (events.length === 0) return;
	// one statement per event — volumes are tiny; a VALUES chain would need
	// careful param expansion for little gain at this scale
	for (const e of events.slice(0, 50)) {
		await db.execute(sql`
			INSERT INTO te9_dev.article_events (post_id, event_type, tab, value, anon_id)
			VALUES (${e.postId}, ${e.type}, ${e.tab}, ${e.value}, ${e.anonId})`);
	}
}

export async function getPostMetrics(postId: string): Promise<ArticleMetrics> {
	const rows = await db.execute<{ event_type: string; tab: string | null; n: number; total_ms: number | null }>(sql`
		SELECT event_type, tab, count(*)::int AS n, sum(value)::int AS total_ms
		FROM te9_dev.article_events WHERE post_id = ${postId}
		GROUP BY event_type, tab`);
	const m: ArticleMetrics = { views: 0, tabClicks: 0, readMinutes: 0, copies: 0, perTab: {} };
	let readMs = 0;
	for (const r of rows) {
		if (r.event_type === 'view') m.views += r.n;
		else if (r.event_type === 'tab_click') {
			m.tabClicks += r.n;
			if (r.tab) m.perTab[r.tab] = (m.perTab[r.tab] ?? 0) + r.n;
		} else if (r.event_type === 'copy') m.copies += r.n;
		else if (r.event_type === 'read_time') readMs += r.total_ms ?? 0;
	}
	m.readMinutes = Math.round(readMs / 60_000);
	return m;
}

/** Lifetime metrics for every published post — the digest cockpit's table. */
export async function metricsForAllPublished(): Promise<Array<{ post: ResolvePost; metrics: ArticleMetrics }>> {
	const posts = await listPublishedPosts(50);
	const out: Array<{ post: ResolvePost; metrics: ArticleMetrics }> = [];
	for (const post of posts) out.push({ post, metrics: await getPostMetrics(post.id) });
	return out;
}

// --- digest log ---

export async function digestSentForWeek(week: string): Promise<boolean> {
	const rows = await db.execute<{ week: string }>(
		sql`SELECT week FROM te9_dev.resolve_digest_log WHERE week = ${week}`
	);
	return rows.length > 0;
}

export async function markDigestSent(week: string): Promise<void> {
	await db.execute(sql`
		INSERT INTO te9_dev.resolve_digest_log (week) VALUES (${week})
		ON CONFLICT (week) DO NOTHING`);
}

/** True when a post with this slug exists (draft-time uniqueness). */
export async function slugExists(slug: string): Promise<boolean> {
	const rows = await db.execute<{ id: string }>(
		sql`SELECT id::text AS id FROM te9_dev.resolve_posts WHERE slug = ${slug} LIMIT 1`
	);
	return rows.length > 0;
}
