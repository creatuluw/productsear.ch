// Resolve scheduler — the weekly loop's clock, running inside the deployment.
// Two guards keep this honest: a globalThis singleton (dev double-imports) and
// week-key dedupe in the DB (ballot/digest never double-send). Publishing is
// additionally lazy — every public /resolve load calls publishDuePosts() — so
// a sleeping scheduler still cannot strand an approved article past its slot.

import { ensureWeeklyBallot, sendWeeklyDigest } from './pipeline';
import { publishDuePosts } from './queries';

const g = globalThis as unknown as { __resolveScheduler?: NodeJS.Timeout };
const CHECK_EVERY_MS = 10 * 60 * 1000; // 10 minutes

function check(): void {
	const now = new Date();
	const day = now.getUTCDay();
	const hour = now.getUTCHours();

	void publishDuePosts();

	// ballot: Monday morning Amsterdam — 08:00 CET = 07:00 UTC, 09:00 CEST = 07:00 UTC
	if (day === 1 && hour >= 6) {
		void ensureWeeklyBallot().catch((e) => console.error('[resolve] ballot failed:', e));
	}

	// digest: Friday afternoon Amsterdam — 13:00 CET = 12:00 UTC, 14:00 CEST = 12:00 UTC
	if (day === 5 && hour >= 12) {
		void sendWeeklyDigest().catch((e) => console.error('[resolve] digest failed:', e));
	}
}

export function startResolveScheduler(): void {
	if (g.__resolveScheduler) return;
	g.__resolveScheduler = setInterval(check, CHECK_EVERY_MS);
	// initial sweep shortly after boot — publish anything due, no sends
	setTimeout(() => {
		void publishDuePosts();
	}, 5_000);
	console.log('[resolve] scheduler started (10-min tick, weekly ballot/digest gates in DB)');
}
