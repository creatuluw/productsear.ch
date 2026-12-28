import type { Handle } from '@sveltejs/kit';
import { agentGuardRequest, noteAgentResponse } from '$lib/server/agent-guard';
import { wantsRawMarkdown, llmMarkdown } from '$lib/server/llms';
import { getFeedSettings } from '$lib/server/feed/queries';
import { startResolveScheduler } from '$lib/server/resolve/scheduler';

startResolveScheduler();

// ?view=llm content negotiation: LLM/API clients (no Accept: text/html, raw=1,
// or an LLM/script user agent — see MARKDOWN_USER_AGENTS) get raw text/markdown
// straight from the server; browsers fall through to the page, which renders
// the same markdown styled.
//
// Also the site-wide visibility layer: X-Robots-Tag keeps private surfaces out
// of indexes (robots.txt prevents crawling but not indexing), and the HTTP
// Link header advertises llms.txt / sitemap / RSS to clients that never parse
// HTML (spec.website Agent Readiness).

// never index admin chrome, auth endpoints, or digest internals (narrower
// than /api wholesale so the /api/feed/og image endpoints stay unfurlable)
const PRIVATE_PREFIXES = ['/admin', '/api/auth', '/api/digest', '/digest'];

// the legacy blog subdomain — repointed at us, so hand it back /blog (301)
const BLOG_HOST = 'blog.productsear.ch';

const LINK_DISCOVERY = [
	'</llms.txt>; rel="llms-txt"; type="text/markdown"',
	'</sitemap.xml>; rel="sitemap"; type="application/xml"'
];
const LINK_RSS = '</feed.xml>; rel="alternate"; type="application/rss+xml"; title="The Drum"';

export const handle: Handle = async ({ event, resolve }) => {
	// Legacy blog subdomain cutover: blog.productsear.ch (formerly an empty
	// Brainer app) now points at this deployment, so any request that arrives
	// on that host is 301'd onto the native /blog surface. One target — the
	// old host never had published posts, so there is nothing pathwise to
	// preserve.
	const { pathname, search } = event.url;
	if (event.url.host === BLOG_HOST) {
		return new Response(null, {
			status: 301,
			headers: { location: `https://productsear.ch/blog${search}` }
		});
	}
	// never intercept SvelteKit's client-navigation data requests (event.url is
	// normalized to the route, so /?view=llm data fetches look like the page) —
	// they must return data JSON or the router throws a 500
	if (event.isDataRequest) return resolve(event);
	// agent guard first: tar pits + probe/rate logging (see agent-guard.ts).
	// Legitimate agents on the documented surface (llms.txt, /skill.md,
	// ?view=llm, /api/search) never touch a trap and pass straight through.
	const guarded = agentGuardRequest(event);
	if ('response' in guarded) return guarded.response;
	if (wantsRawMarkdown(event.url, event.request)) {
		const md = await llmMarkdown(event.url);
		if (md) return md;
	}
	const res = await resolve(event);
	noteAgentResponse(event, res.status);
	if (PRIVATE_PREFIXES.some((p) => event.url.pathname.startsWith(p))) {
		res.headers.set('X-Robots-Tag', 'noindex, nofollow');
	}
	if ((res.headers.get('content-type') ?? '').includes('text/html')) {
		// the drum dark? its RSS advertisement drops out of discovery
		const link = (await getFeedSettings()).enabled ? [...LINK_DISCOVERY, LINK_RSS] : LINK_DISCOVERY;
		res.headers.append('Link', link.join(', '));
	}
	return res;
};
