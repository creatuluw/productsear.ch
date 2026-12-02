import { listPublishedPosts } from '$lib/server/resolve/queries';
import type { RequestHandler } from './$types';

// Resolve as RSS 2.0 — soft-launched twin of the /resolve hub (same
// hygiene as /feed.xml: atom:link self, stable guids).

const ORIGIN = 'https://productsear.ch';

function esc(s: string): string {
	return s
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function rfc822(iso: string | null): string {
	const t = iso ? Date.parse(iso) : NaN;
	return Number.isNaN(t) ? new Date().toUTCString() : new Date(t).toUTCString();
}

export const GET: RequestHandler = async () => {
	const posts = await listPublishedPosts(50);

	const entries = posts
		.map(
			(p) => `\t<item>
\t\t<title>${esc(p.title)}</title>
\t\t<link>${ORIGIN}/resolve/${esc(p.slug)}</link>
\t\t<guid isPermaLink="false">${esc(p.id)}</guid>
\t\t<pubDate>${rfc822(p.publishedAt ?? p.createdAt)}</pubDate>
\t\t<description>${esc(p.tabs.problem?.synopsis ?? '')}</description>
\t</item>`
		)
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Resolve — productsear.ch</title>
		<link>${ORIGIN}/resolve</link>
		<description>One real problem every week — solution paths from the collection, a copy-paste spec for your LLM, and a grilling prompt for your own situation.</description>
		<language>en-us</language>
		<atom:link href="${ORIGIN}/resolve.xml" rel="self" type="application/rss+xml" />
${entries}
	</channel>
</rss>
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=900'
		}
	});
};
