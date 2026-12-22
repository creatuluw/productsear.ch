import { blogSkillMd } from '$lib/server/blog-skill';
import type { RequestHandler } from './$types';

// serve with the trailing slash (the skill URL is published as /blog/skill/)
export const trailingSlash = 'always';

// The blog-writing skill as pure text — the self-contained guide for how
// productsear.ch blog posts are written (voice + workflow + cover rules).
// Humans can read it in a browser; agents get the same bytes (ADR 0003).
export const GET: RequestHandler = () =>
	new Response(blogSkillMd(), {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
