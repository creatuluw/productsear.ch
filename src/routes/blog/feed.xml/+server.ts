import { getPublishedPosts } from '$lib/server/blog';
import type { RequestHandler } from './$types';

// Blog RSS 2.0 — mirrors /resolve.xml and /feed.xml conventions:
// hand-built, atom:link rel=self, stable guids, short cache.
const ORIGIN = 'https://productsear.ch';

function esc(s: string): string {
	return s
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

export const GET: RequestHandler = async () => {
	const posts = getPublishedPosts();

	const items = posts
		.map((p) => {
			const url = `${ORIGIN}/blog/posts/${p.slug}`;
			return `\t<item>
\t\t<title>${esc(p.title)}</title>
\t\t<link>${url}</link>
\t\t<guid isPermaLink="true">${url}</guid>
\t\t<pubDate>${new Date(p.date).toUTCString()}</pubDate>
\t\t<description>${esc(p.description)}</description>
${(p.categories ?? []).map((c) => `\t\t<category>${esc(c)}</category>`).join('\n')}
\t</item>`;
		})
		.join('\n');

	const lastBuild = posts.length
		? new Date(Math.max(...posts.map((p) => new Date(p.date).getTime()))).toUTCString()
		: new Date().toUTCString();

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>productsear.ch blog</title>
<link>${ORIGIN}/blog</link>
<atom:link href="${ORIGIN}/blog/feed.xml" rel="self" type="application/rss+xml"/>
<description>Articles on tools, building and choosing software for knowledge work.</description>
<language>en-us</language>
<lastBuildDate>${lastBuild}</lastBuildDate>
${items}
</channel>
</rss>
`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=1800'
		}
	});
};
