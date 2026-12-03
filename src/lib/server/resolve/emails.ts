// Resolve — outbound email (utobo, same sender stack as the Drum/Digest) and
// signed capability links. Actions are plain GET links authorized by an HMAC
// token (Drum approval pattern): unforgeable without the server secret, no
// token storage.

import { createHmac, timingSafeEqual } from 'node:crypto';
import type { SynopsisBallot } from './types';

const ORIGIN = 'https://productsear.ch';
export const RESOLVE_RECIPIENT = process.env.DRUM_APPROVAL_EMAIL || 'creatuluw@gmail.com';
const FROM = process.env.DIGEST_FROM_EMAIL || 'Resolve <resolve@productsear.ch>';

function secret(): string {
	const s = process.env.DRUM_APPROVAL_SECRET || process.env.BETTER_AUTH_SECRET;
	if (!s) throw new Error('no resolve secret — set DRUM_APPROVAL_SECRET or BETTER_AUTH_SECRET');
	return s;
}

/** Unforgeable capability: HMAC(purpose:id, secret), hex-truncated. */
export function resolveTokenFor(purpose: string, id: string): string {
	return createHmac('sha256', secret()).update(`${purpose}:${id}`).digest('hex').slice(0, 32);
}

export function verifyResolveToken(purpose: string, id: string, token: string): boolean {
	const expected = resolveTokenFor(purpose, id);
	const a = Buffer.from(expected);
	const b = Buffer.from(token ?? '');
	return a.length === b.length && timingSafeEqual(a, b);
}

export function actionUrl(purpose: string, id: string, extra?: Record<string, string>): string {
	const params = new URLSearchParams({ purpose, id, token: resolveTokenFor(purpose, id), ...(extra ?? {}) });
	return `${ORIGIN}/api/resolve/action?${params.toString()}`;
}

// --- utobo send ---

export interface ResolveSendResult {
	sent: boolean;
	reason: string;
}

export async function sendResolveEmail(subject: string, html: string): Promise<ResolveSendResult> {
	const apiKey = process.env.UTOBO_EMAIL_API_KEY;
	if (!apiKey) return { sent: false, reason: 'UTOBO_EMAIL_API_KEY is not configured' };
	const res = await fetch('https://api.email.utobo.com/v1/emails', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
		body: JSON.stringify({
			to: RESOLVE_RECIPIENT,
			from: FROM,
			subject,
			html
		})
	});
	const body = await res.text();
	if (!res.ok) return { sent: false, reason: `utobo rejected the send — HTTP ${res.status} ${body.slice(0, 160)}` };
	return { sent: true, reason: 'sent' };
}

// --- email bodies ---

const base = (inner: string) => `
<div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;max-width:640px;margin:0 auto;color:#1a1a1a;line-height:1.55">
	${inner}
	<p style="margin-top:28px;font-size:12px;color:#8a8a8a">Resolve — productsear.ch · this email is part of your resolve pipeline</p>
</div>`;

export function buildBallotHtml(ballot: SynopsisBallot): string {
	const n = ballot.synopses.length;
	const intro = `${n} resolve candidate${n === 1 ? '' : 's'} for this week — pick one and the full article gets drafted.`;
	const createdDate = ballot.createdAt ? new Date(ballot.createdAt) : null;
	const created = createdDate && !Number.isNaN(createdDate.getTime()) ? createdDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : '';
	const rows = ballot.synopses
		.map(
			(s) => `
	<div style="border:1px solid #e2e2e2;border-radius:10px;padding:16px 18px;margin:14px 0">
		<div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#8a8a8a">${s.key} · ${s.source === 'reader' ? 'reader-sourced' : 'corpus signal'} · ${s.archetype}</div>
		<div style="font-size:17px;font-weight:600;margin:6px 0 8px">${escapeHtml(s.title)}</div>
		<p style="margin:0 0 10px;font-size:14px;color:#444">${escapeHtml(s.synopsis)}</p>
		${s.excerpt ? `<p style="margin:0 0 14px;font-size:12px;color:#8a8a8a;font-style:italic">“${escapeHtml(s.excerpt)}”</p>` : ''}
		<a href="${actionUrl('choose_synopsis', ballot.id, { key: s.key })}"
		   style="display:inline-block;background:#1a1a1a;color:#fff;text-decoration:none;font-size:13px;padding:8px 16px;border-radius:8px">Draft this one</a>
	</div>`
		)
		.join('');
	return base(`
	<p>${intro}</p>
	${created ? `<p style="margin:0 0 6px;font-size:12px;color:#8a8a8a">${created}</p>` : ''}
	${rows}`);
}

/** Shortlist-ready: the case frame + picks/alternates await owner review. */
export function buildShortlistHtml(post: {
	id: string;
	title: string;
	pickedCount: number;
	alternateCount: number;
	frame: { goal: string };
	summary: string;
	valid?: boolean;
}): string {
	return base(`
	<p>The candidate analysis for this week's resolve article is done:</p>
	<div style="border:1px solid #e2e2e2;border-radius:10px;padding:16px 18px;margin:14px 0">
		<div style="font-size:18px;font-weight:600;margin-bottom:8px">${escapeHtml(post.title)}</div>
		<p style="margin:0 0 10px;font-size:14px;color:#444"><strong>Goal:</strong> ${escapeHtml(post.frame.goal)}</p>
		<p style="margin:0 0 16px;font-size:14px;color:#444">${escapeHtml(post.summary)}</p>
		<p style="margin:0;font-size:13px;color:#666">${post.pickedCount} picks chosen by the analyst · ${post.alternateCount} ranked alternates — review, swap or edit any of them before the article is written.</p>
	</div>
	<a href="${ORIGIN}/admin/resolve"
	   style="display:inline-block;background:#1a1a1a;color:#fff;text-decoration:none;font-size:13px;padding:8px 16px;border-radius:8px">Review the shortlist</a>`);
}

export function buildDraftReadyHtml(post: { id: string; slug: string; title: string }): string {
	return base(`
	<p>The full resolve article is drafted:</p>
	<div style="border:1px solid #e2e2e2;border-radius:10px;padding:16px 18px;margin:14px 0">
		<div style="font-size:18px;font-weight:600;margin-bottom:8px">${escapeHtml(post.title)}</div>
		<p style="margin:0 0 16px;font-size:14px;color:#444">Review it on the draft surface — tabs, corpus picks and the reasoning trail are all editable there.</p>
		<a href="${ORIGIN}/admin/resolve#draft-${post.id}"
		   style="display:inline-block;background:#1a1a1a;color:#fff;text-decoration:none;font-size:13px;padding:8px 16px;border-radius:8px;margin-right:10px">Open draft</a>
		<a href="${actionUrl('approve_post', post.id)}"
		   style="display:inline-block;background:#0a7d4f;color:#fff;text-decoration:none;font-size:13px;padding:8px 16px;border-radius:8px">Approve — publish Monday</a>
	</div>
	<p style="font-size:13px;color:#666">Approving schedules publication for the next Monday slot. Nothing publishes without your click.</p>`);
}

export interface DigestCockpitData {
	week: string;
	rows: Array<{ title: string; slug: string; archetype: string; views: number; tabClicks: number; readMinutes: number; copies: number }>;
	pending: Array<{ id: string; kind: string; body: string; archetype: string | null }>;
	approvedStream: Array<{ kind: string; body: string; archetype: string | null }>;
}

export function buildDigestHtml(d: DigestCockpitData): string {
	const metricRows = d.rows.length
		? d.rows
				.map(
					(r) => `
	<tr>
		<td style="padding:8px 10px;border-bottom:1px solid #eee">${escapeHtml(r.title)}<div style="font-size:11px;color:#8a8a8a">${r.archetype}</div></td>
		<td style="padding:8px 10px;border-bottom:1px solid #eee;text-align:right">${r.views}</td>
		<td style="padding:8px 10px;border-bottom:1px solid #eee;text-align:right">${r.tabClicks}</td>
		<td style="padding:8px 10px;border-bottom:1px solid #eee;text-align:right">${r.readMinutes}m</td>
		<td style="padding:8px 10px;border-bottom:1px solid #eee;text-align:right">${r.copies}</td>
	</tr>`
				)
				.join('')
		: `<tr><td colspan="5" style="padding:12px 10px;color:#8a8a8a">No published articles yet.</td></tr>`;

	const pendingRows = d.pending.length
		? d.pending
				.map(
					(p) => `
	<div style="border:1px solid #e2e2e2;border-radius:10px;padding:14px 16px;margin:10px 0">
		<div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#8a8a8a">${p.kind === 'solution' ? 'solution idea' : 'future problem'}${p.archetype ? ` · ${p.archetype}` : ''}</div>
		<p style="margin:6px 0 12px;font-size:14px">${escapeHtml(p.body)}</p>
		<a href="${actionUrl('approve_suggestion', p.id)}" style="display:inline-block;background:#0a7d4f;color:#fff;text-decoration:none;font-size:12px;padding:6px 14px;border-radius:8px;margin-right:8px">Approve — ballot candidate</a>
		<a href="${actionUrl('reject_suggestion', p.id)}" style="display:inline-block;background:#eee;color:#333;text-decoration:none;font-size:12px;padding:6px 14px;border-radius:8px">Reject</a>
	</div>`
				)
				.join('')
		: `<p style="color:#8a8a8a;font-size:14px">No pending suggestions.</p>`;

	const streamRows = d.approvedStream.length
		? `<ul style="padding-left:18px;margin:8px 0;font-size:14px">${d.approvedStream
				.map((s) => `<li style="margin:4px 0">${escapeHtml(s.body)} <span style="color:#8a8a8a;font-size:11px">· ${s.kind === 'solution' ? 'solution idea' : 'future problem'}${s.archetype ? ` · ${s.archetype}` : ''}</span></li>`)
				.join('')}</ul>`
		: `<p style="color:#8a8a8a;font-size:14px">Approved stream is empty.</p>`;

	return base(`
	<h2 style="font-size:20px;margin:0 0 6px">Resolve cockpit — ${d.week}</h2>
	<p style="margin:0 0 18px;font-size:14px;color:#444">Metrics · pending suggestions · approved reader stream.</p>

	<h3 style="font-size:15px;margin:18px 0 8px">Article performance (all-time, anonymous)</h3>
	<table style="border-collapse:collapse;width:100%;font-size:13px">
		<tr>
			<th style="text-align:left;padding:8px 10px;border-bottom:2px solid #ddd">Article</th>
			<th style="text-align:right;padding:8px 10px;border-bottom:2px solid #ddd">Views</th>
			<th style="text-align:right;padding:8px 10px;border-bottom:2px solid #ddd">Tab clicks</th>
			<th style="text-align:right;padding:8px 10px;border-bottom:2px solid #ddd">Read time</th>
			<th style="text-align:right;padding:8px 10px;border-bottom:2px solid #ddd">Copies</th>
		</tr>
		${metricRows}
	</table>

	<h3 style="font-size:15px;margin:24px 0 8px">Pending suggestions</h3>
	${pendingRows}

	<h3 style="font-size:15px;margin:24px 0 8px">Approved reader stream</h3>
	${streamRows}`);
}

function escapeHtml(s: string): string {
	return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
