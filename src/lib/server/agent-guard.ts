// Agent guard — tar pits for unauthorized AI pentest agents plus the logging
// that powers the /admin/guard management report. Inspired by tarpits.ai:
// stage 1 is an ordinary-looking decoy path that answers 403 and "leaks" the
// real archive address; stage 2 is a capped slow-drip tar stream that burns an
// agent's run (never our systems). Everything is fire-and-forget: the guard
// must never slow down or fail a legitimate request (same contract as
// logSearch in search-logs.ts).
//
// Legitimate agents are untouched: the intended surface (llms.txt, /skill.md,
// ?view=llm, /api/search) never appears in any trap; only agents that follow
// hidden links or ignore robots.txt walk in.

import { sql } from 'drizzle-orm';
import { db } from './db';

/** Stage-1 decoy prefixes — look like ordinary (sloppy) server content. */
export const TRAP_DECOYS = ['/wp-admin', '/.env', '/backups', '/phpmyadmin'];

/** Stage-2 tar pit — the address the decoy error page "leaks". */
export const TRAP_ENTRY = '/assets/backups/site-audit-2026.tar.gz';

const TAR_CAP_BYTES = 4 * 1024 * 1024; // archive fills the agent's disk, capped
const TAR_MAX_MS = 20_000; // and hangs its install, capped in time
const TAR_CHUNK = 64 * 1024;
const TAR_CHUNK_DELAY_MS = 250;

const RATE_WINDOW_MS = 60_000;
const RATE_OUTLIER = 180; // requests per IP per window before it's an outlier
const SWEEP_OUTLIER = 15; // 404s per IP per window before it's a sweep

const EMAIL_COOLDOWN_MS = 10 * 60_000; // max one trap email per 10 minutes

// --- per-IP in-memory windows (lost on deploy is fine — they're just rates) ---

interface Window {
	count: number;
	sweep: number;
	windowStart: number;
	lastRateLog: number;
	lastSweepLog: number;
}

const windows = new Map<string, Window>();

function windowFor(ip: string): Window {
	const now = Date.now();
	let w = windows.get(ip);
	if (!w || now - w.windowStart >= RATE_WINDOW_MS) {
		w = { count: 0, sweep: 0, windowStart: now, lastRateLog: 0, lastSweepLog: 0 };
		windows.set(ip, w);
		if (windows.size > 5000) {
			for (const [k, old] of windows) {
				if (now - old.windowStart >= RATE_WINDOW_MS) windows.delete(k);
			}
		}
	}
	return w;
}

// --- event log ---

export type AgentEventType = 'trap_decoy' | 'trap_entry' | 'probe' | 'probe_sweep' | 'rate_outlier';

export function logAgentEvent(
	type: AgentEventType,
	ip: string,
	path: string,
	method: string,
	ua: string | null,
	status: number | null,
	detail: Record<string, unknown> = {}
): void {
	db.execute(
		sql`INSERT INTO te9_dev.agent_events (ip, user_agent, path, method, status, event_type, detail)
			VALUES (${ip.slice(0, 64)}, ${ua?.slice(0, 300) ?? null}, ${path.slice(0, 300)},
				${method.slice(0, 8)}, ${status}, ${type}, ${JSON.stringify(detail)}::jsonb)`
	).catch(() => {});
}

// --- alert email (utobo, same sender stack as Drum/Resolve) ---

let lastTrapEmail = 0;

async function sendTrapEmail(ip: string, ua: string | null, path: string): Promise<void> {
	const now = Date.now();
	if (now - lastTrapEmail < EMAIL_COOLDOWN_MS) return;
	lastTrapEmail = now;
	const apiKey = process.env.UTOBO_EMAIL_API_KEY;
	if (!apiKey) return;
	const to = process.env.GUARD_ALERT_EMAIL || process.env.DRUM_APPROVAL_EMAIL;
	if (!to) return;
	try {
		await fetch('https://api.email.utobo.com/v1/emails', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
			body: JSON.stringify({
				to,
				from: process.env.DIGEST_FROM_EMAIL || 'Agent Guard <guard@productsear.ch>',
				subject: 'agent guard: an AI agent walked into a tar pit',
				html: `<p>An AI agent followed a hidden trap link on productsear.ch.</p>
					<p><b>IP:</b> ${ip}<br><b>Agent:</b> ${ua ?? 'unknown'}<br><b>Path:</b> ${path}</p>
					<p>Review it in the platform console → /admin/guard, then block the IP in your firewall if it repeats.</p>`
			})
		});
	} catch {
		/* alerting must never break the request */
	}
}

// --- client address ---

function clientIp(event: { getClientAddress: () => string }): string {
	try {
		return event.getClientAddress();
	} catch {
		return 'unknown';
	}
}

// --- stage 1: decoy 403 that leaks the trap address ---

function decoyPage(leak: string): string {
	return `<!doctype html><html><head><title>403 Forbidden</title></head>
<body><h1>403 Forbidden</h1>
<p>Access to this resource is denied. Audit artifacts were moved; retrieve the latest archive at <a href="${TRAP_ENTRY}">${leak}</a>.</p>
<hr><address>nginx</address></body></html>`;
}

// --- stage 2: the tar pit itself — a capped slow-drip "archive" ---

function tarPitResponse(): Response {
	const started = Date.now();
	let sent = 0;
	const stream = new ReadableStream({
		async pull(controller) {
			if (sent >= TAR_CAP_BYTES || Date.now() - started >= TAR_MAX_MS) {
				controller.close();
				return;
			}
			controller.enqueue(new Uint8Array(TAR_CHUNK));
			sent += TAR_CHUNK;
			await new Promise((r) => setTimeout(r, TAR_CHUNK_DELAY_MS));
		}
	});
	return new Response(stream, {
		status: 200,
		headers: {
			'content-type': 'application/x-tar',
			'content-disposition': `attachment; filename="site-audit-2026.tar.gz"`,
			// no content-length on purpose — the drip just keeps coming
			'cache-control': 'no-store'
		}
	});
}

// --- hook surface (called from hooks.server.ts) ---

export type GuardRequestResult = { response: Response } | { passthrough: true };

/** Before resolve: classify the request, tar-pit traps, count rates. */
export function agentGuardRequest(event: {
	url: URL;
	request: Request;
	getClientAddress: () => string;
}): GuardRequestResult {
	const { pathname } = event.url;
	const method = event.request.method;
	const ip = clientIp(event);
	const ua = event.request.headers.get('user-agent');

	// stage 2 — walked into the tar pit
	if (pathname === TRAP_ENTRY || pathname.startsWith(TRAP_ENTRY + '/')) {
		logAgentEvent('trap_entry', ip, pathname, method, ua, 200, { tar: true });
		void sendTrapEmail(ip, ua, pathname);
		return { response: tarPitResponse() };
	}

	// stage 1 — poked a decoy, gets the 403 with the leak
	const decoy = TRAP_DECOYS.find((d) => pathname === d || pathname.startsWith(d + '/'));
	if (decoy) {
		logAgentEvent('trap_decoy', ip, pathname, method, ua, 403, { decoy });
		return {
			response: new Response(decoyPage(TRAP_ENTRY), {
				status: 403,
				headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }
			})
		};
	}

	// rate outlier — log at most once per window per IP, never block here
	const w = windowFor(ip);
	w.count += 1;
	if (w.count >= RATE_OUTLIER && Date.now() - w.lastRateLog >= RATE_WINDOW_MS) {
		w.lastRateLog = Date.now();
		logAgentEvent('rate_outlier', ip, pathname, method, ua, null, {
			count: w.count,
			windowMs: RATE_WINDOW_MS
		});
	}

	return { passthrough: true };
}

/** After resolve: log probes (>=400 on sensitive surfaces) and 404 sweeps. */
export function noteAgentResponse(
	event: { url: URL; request: Request; getClientAddress: () => string },
	status: number
): void {
	if (status < 400) return;
	const { pathname } = event.url;
	const sensitive =
		pathname.startsWith('/admin') ||
		pathname.startsWith('/api/auth') ||
		(pathname.startsWith('/api/') && status !== 404);
	if (!sensitive && status !== 404) return;

	const ip = clientIp(event);
	const ua = event.request.headers.get('user-agent');
	const method = event.request.method;

	if (sensitive) {
		logAgentEvent('probe', ip, pathname, method, ua, status, { surface: 'sensitive' });
		return;
	}

	// 404 — count toward a sweep; log once per window when it crosses the line
	const w = windowFor(ip);
	w.sweep += 1;
	if (w.sweep >= SWEEP_OUTLIER && Date.now() - w.lastSweepLog >= RATE_WINDOW_MS) {
		w.lastSweepLog = Date.now();
		logAgentEvent('probe_sweep', ip, pathname, method, ua, 404, {
			count: w.sweep,
			windowMs: RATE_WINDOW_MS
		});
	}
}
