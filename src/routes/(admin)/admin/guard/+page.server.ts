import { sql } from 'drizzle-orm';
import { fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { requireAdmin } from '$lib/server/admin-guard';
import type { PageServerLoad, Actions } from './$types';

// Agent guard report — who is poking the traps and the sensitive surfaces,
// and the per-IP resolution loop (mark reviewed). Read-heavy, one write action.

export const load: PageServerLoad = async () => {
	const stats = await db.execute<{ today: number; last7d: number; unreviewed: number }>(sql`
		SELECT
			count(*) FILTER (WHERE created_at >= now() - interval '24 hours')::int AS today,
			count(*) FILTER (WHERE created_at >= now() - interval '7 days')::int AS last7d,
			count(*) FILTER (WHERE NOT reviewed)::int AS unreviewed
		FROM te9_dev.agent_events`);

	const byType = await db.execute<{ event_type: string; n: number }>(sql`
		SELECT event_type, count(*)::int AS n
		FROM te9_dev.agent_events
		WHERE created_at >= now() - interval '7 days'
		GROUP BY event_type ORDER BY n DESC`);

	const offenders = await db.execute<{
		ip: string;
		n: number;
		traps: number;
		paths: number;
		agents: string | null;
		last_seen: string;
		unreviewed: number;
	}>(sql`
		SELECT ip,
			count(*)::int AS n,
			count(*) FILTER (WHERE event_type IN ('trap_decoy', 'trap_entry'))::int AS traps,
			count(DISTINCT path)::int AS paths,
			(SELECT user_agent FROM te9_dev.agent_events e2
				WHERE e2.ip = e.ip AND e2.user_agent IS NOT NULL
				ORDER BY created_at DESC LIMIT 1) AS agents,
			max(created_at)::text AS last_seen,
			count(*) FILTER (WHERE NOT reviewed)::int AS unreviewed
		FROM te9_dev.agent_events e
		WHERE created_at >= now() - interval '7 days'
		GROUP BY ip
		ORDER BY n DESC
		LIMIT 15`);

	const recent = await db.execute<{
		id: number;
		created_at: string;
		ip: string;
		path: string;
		method: string;
		status: number | null;
		event_type: string;
		user_agent: string | null;
		reviewed: boolean;
	}>(sql`
		SELECT id, created_at::text AS created_at, ip, path, method, status, event_type,
			user_agent, reviewed
		FROM te9_dev.agent_events
		ORDER BY created_at DESC
		LIMIT 60`);

	return {
		stats: stats[0] ?? { today: 0, last7d: 0, unreviewed: 0 },
		byType,
		offenders,
		recent
	};
};

export const actions: Actions = {
	// resolution loop: mark every event for one IP as reviewed
	resolve: async ({ request }) => {
		const session = await requireAdmin(request.headers);
		if (!session) return fail(403, { message: 'denied' });
		const form = await request.formData();
		const ip = String(form.get('ip') ?? '').trim();
		if (!ip) return fail(400, { message: 'no ip given' });
		await db.execute(sql`UPDATE te9_dev.agent_events SET reviewed = true WHERE ip = ${ip}`);
		return { ok: true, ip };
	}
};
