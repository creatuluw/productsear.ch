import { json } from '@sveltejs/kit';
import { getPostById, insertEvents } from '$lib/server/resolve/queries';
import type { RequestHandler } from './$types';

// Anonymous event intake — views, tab clicks, read-time seconds, copy usage.
// No cookies, no PII: anon_id is a random browser-side uuid. Be liberal in
// what we accept, strict in what we store (event type allowlist, value caps,
// published posts only).

const TYPES = new Set(['view', 'tab_click', 'read_time', 'copy']);
const TABS = new Set(['problem', 'solutions', 'spec', 'your-take', 'suggest']);
const MAX_BATCH = 50;
const MAX_VALUE = 600; // seconds per read_time event
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const POST: RequestHandler = async ({ request }) => {
	const payload = await request.json().catch(() => null);
	const raw = Array.isArray(payload?.events) ? payload.events : [];
	const accepted: Array<{ postId: string; type: string; tab: string | null; value: number | null; anonId: string | null }> = [];
	const seenPosts = new Map<string, boolean>();

	for (const e of raw.slice(0, MAX_BATCH)) {
		const postId = typeof e?.post_id === 'string' ? e.post_id : '';
		const type = typeof e?.type === 'string' ? e.type : '';
		if (!postId || !TYPES.has(type) || !UUID_RE.test(postId)) continue;
		// one DB probe per distinct post — malformed uuids never reach PG
		if (!seenPosts.has(postId)) {
			const post = await getPostById(postId).catch(() => null);
			seenPosts.set(postId, post?.status === 'published');
		}
		if (!seenPosts.get(postId)) continue;
		const tab = typeof e?.tab === 'string' && TABS.has(e.tab) ? e.tab : null;
		let value: number | null = typeof e?.value === 'number' && Number.isFinite(e.value) ? Math.round(e.value) : null;
		if (value !== null && (value < 0 || value > MAX_VALUE)) value = Math.min(Math.max(value, 0), MAX_VALUE);
		const anonId = typeof e?.anon_id === 'string' ? e.anon_id.slice(0, 64) : null;
		accepted.push({ postId, type, tab, value, anonId });
	}

	try {
		await insertEvents(accepted);
	} catch {
		/* analytics must never surface */
	}
	return json({ ok: true, accepted: accepted.length });
};
