import { json } from '@sveltejs/kit';
import { createHash } from 'node:crypto';
import { ARCHETYPES } from '$lib/archetypes';
import { draftJson } from '$lib/server/feed/llm';
import { insertSuggestion, recentSuggestionCount } from '$lib/server/resolve/queries';
import type { RequestHandler } from './$types';

// Suggest intake — the reader webform's endpoint (spec: dual-layer defense).
// Layer 1 here: honeypot + length caps + per-IP rate limiting + basic link
// flood filtering; archetype classification at intake so trends work.
// Layer 2 (owner approval) lives in the digest cockpit.

function ipHashOf(request: Request): string {
	const ip =
		request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
		request.headers.get('x-real-ip') ||
		'unknown';
	return createHash('sha256').update(ip).digest('hex').slice(0, 16);
}

const MAX_BODY = 1000;
const RATE_LIMIT_PER_HOUR = 3;

export const POST: RequestHandler = async ({ request }) => {
	const payload = await request.json().catch(() => null);
	const kind = payload?.kind === 'solution' ? 'solution' : payload?.kind === 'future_problem' ? 'future_problem' : null;
	const body = typeof payload?.body === 'string' ? payload.body.trim() : '';
	const honeypot = typeof payload?.honeypot === 'string' ? payload.honeypot : '';

	// honeypot: bots fill the invisible field — respond 200 so they learn nothing
	if (honeypot) return json({ ok: true });
	if (!kind) return json({ error: 'pick a suggestion kind' }, { status: 400 });
	if (body.length < 8) return json({ error: 'a little more detail, please (8+ characters)' }, { status: 400 });
	if (body.length > MAX_BODY) return json({ error: `too long — ${MAX_BODY} characters max` }, { status: 400 });
	// link-flood filter: 2+ URLs in a short submission is spam-shaped
	if ((body.match(/https?:\/\//g) ?? []).length >= 2 && body.length < 300)
		return json({ error: 'too many links for a suggestion — describe it in words' }, { status: 400 });

	const ipHash = ipHashOf(request);
	if ((await recentSuggestionCount(ipHash)) >= RATE_LIMIT_PER_HOUR)
		return json({ error: 'rate limit — try again later' }, { status: 429 });

	// archetype classification (LLM, graceful fallback)
	let archetype: string | null = null;
	try {
		const slugs = ARCHETYPES.map((a) => a.slug).join(', ');
		const { data: res } = await draftJson<{ archetype: string }>(
			`Classify this reader suggestion into exactly one collection archetype. Archetype slugs: ${slugs}. Suggestion (kind: ${kind}): "${body.slice(0, 400)}"`,
			'Return JSON: {"archetype":"<slug>"} — the closest slug, or "utility-other".',
			80
		);
		if (res.archetype && ARCHETYPES.some((a) => a.slug === res.archetype)) archetype = res.archetype;
	} catch {
		/* classification is best-effort */
	}

	const inserted = await insertSuggestion({ kind, body, archetype, ipHash });
	return json({ ok: true, id: inserted.id, archetype });
};
