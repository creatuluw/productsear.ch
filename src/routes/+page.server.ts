import { sql } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { hybridSearch } from '$lib/server/search';
import { logSearch, logSearchEvent } from '$lib/server/search-logs';
import { searchLlmView } from '$lib/server/llmview';
	import { corpusOverviewMd } from '$lib/server/llms';
import { getFeedSettings, listPublished } from '$lib/server/feed/queries';
import { FEED_TYPE_BY_SLUG, type FeedType } from '$lib/server/feed/types';
import type { PageServerLoad } from './$types';

// Live corpus state for the instrument readout + the ?view=llm twin.
// Optionally carries the latest drum cards (admin-flagged, spec slice E:
// center space, vanish the moment a search starts — the client shows them
// only in the idle no-query state).
export const load: PageServerLoad = async ({ url }) => {
	const c = await db.execute<{ n: number }>(sql`SELECT count(*)::int AS n FROM te9_dev.bookmarks`);
	const s = await db.execute<{ t: string | null }>(
		sql`SELECT max(synced_at)::text AS t FROM te9_dev.bookmarks`
	);
	const a = await db.execute<{ n: number }>(
		sql`SELECT count(*)::int AS n FROM te9_dev.bookmark_analysis`
	);
	const r = await db.execute<{ n: number }>(
		sql`SELECT count(*)::int AS n FROM te9_dev.bookmarks WHERE raindrop_created_at >= now() - interval '30 days'`
	);

	const data = {
		bookmarkCount: c[0].n,
		lastSynced: s[0].t,
		analyzedCount: a[0].n,
		recentCount: r[0].n
	};

	if (url.searchParams.get('view') === 'llm') {
		const q = url.searchParams.get('q')?.trim() ?? '';
		const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
		if (q) {
			const started = performance.now();
			const res = await hybridSearch(q, page, 20);
			// agent twin searches land in the same log, tagged 'llm'
			logSearch(q, 'llm', res.total, performance.now() - started);
			logSearchEvent(q, 'llm', res, performance.now() - started);
			return { ...data, llm: searchLlmView(q, res, 0) };
		}
		return { ...data, llm: await corpusOverviewMd() };
	}

	// recent LLM/agent searches (last 30 min) — the "an LLM is browsing" feed
	const llmActivity = await db.execute<{ query: string; results: number; created_at: string }>(sql`
		SELECT query, results, created_at::text AS created_at
		FROM te9_dev.search_logs
		WHERE source IN ('api', 'llm') AND created_at >= now() - interval '30 minutes'
		ORDER BY created_at DESC LIMIT 8`);

	const settings = await getFeedSettings();
	let drum: { items: Array<{ id: string; typeName: string; headline: string; standfirst: string | null; listingId: number | null }> } | null = null;
	if (settings.homepageCardsEnabled) {
		const latest = await listPublished(3);
		drum = {
			items: latest.map((i) => ({
				id: i.id,
				typeName: FEED_TYPE_BY_SLUG.get(i.type as FeedType)?.name ?? i.type,
				headline: i.body.headline,
				standfirst: i.body.standfirst ?? null,
				listingId: i.listingId
			}))
		};
	}
	return { ...data, drum, llmActivity };
};
