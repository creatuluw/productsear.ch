import type { RequestHandler } from './$types';
import { verifyResolveToken } from '$lib/server/resolve/emails';
import { chooseSynopsis, approvePostById, rejectPostById } from '$lib/server/resolve/pipeline';
import { setSuggestionStatus, getPostById } from '$lib/server/resolve/queries';

// Signed GET actions from the resolve emails (Drum approval pattern): the
// capability is HMAC(purpose:id) — no auth session needed in the mail client,
// nothing forgeable without the server secret.

const done = (message: string, ok = true) =>
	new Response(
		`<!doctype html><html><head><meta charset="utf-8"><title>resolve</title><style>body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#f9fbfa;color:#1a1a1a}div{max-width:420px;text-align:center;padding:32px;border:1px solid #e2e2e2;border-radius:12px}h1{font-size:18px;margin:0 0 8px}p{font-size:14px;color:#666;margin:0}</style></head><body><div><h1>${ok ? '✓' : '✕'} ${message}</h1><p>You can close this tab.</p></div></body></html>`,
		{ status: ok ? 200 : 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
	);

export const GET: RequestHandler = async ({ url }) => {
	const purpose = url.searchParams.get('purpose') ?? '';
	const id = url.searchParams.get('id') ?? '';
	const key = url.searchParams.get('key') ?? '';
	const token = url.searchParams.get('token') ?? '';

	// token forms accepted: per-option (id:key, the future standard) and plain id
	// (what the current ballot emails carry)
	const tokenForms = purpose === 'choose_synopsis' ? [`${id}:${key}`, id] : [id];
	if (!id || !tokenForms.some((tid) => verifyResolveToken(purpose, tid, token))) return done('invalid or expired link', false);

	switch (purpose) {
		case 'choose_synopsis': {
			const res = await chooseSynopsis(id, key);
			return res.postId
				? done('Choice received — the article is being drafted. You will get a draft-ready email.')
				: done(`Could not choose: ${res.reason}`, false);
		}
		case 'approve_post': {
			const ok = await approvePostById(id);
			const post = ok ? await getPostById(id) : null;
			return ok
				? done(`Approved — "${post?.title ?? ''}" is scheduled for its Monday slot.`)
				: done('Post not found or already decided', false);
		}
		case 'reject_post': {
			const ok = await rejectPostById(id);
			return ok ? done('Draft rejected.') : done('Post not found', false);
		}
		case 'approve_suggestion': {
			await setSuggestionStatus(id, 'approved');
			return done('Suggestion approved — it joins the ballot candidate pool.');
		}
		case 'reject_suggestion': {
			await setSuggestionStatus(id, 'rejected');
			return done('Suggestion rejected.');
		}
		default:
			return done('unknown action', false);
	}
};
