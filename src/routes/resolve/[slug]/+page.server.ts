import { error } from '@sveltejs/kit';
import { getPublishedPostBySlug } from '$lib/server/resolve/queries';
import { resolvePostLlmView } from '$lib/server/resolve/llm';
import type { PageServerLoad } from './$types';

// One resolve article — the 5-tab reading surface. Published posts only
// (drafts live on the admin draft surface). ?view=llm serves the raw twin.
export const load: PageServerLoad = async ({ params, url }) => {
	const post = await getPublishedPostBySlug(params.slug);
	if (!post) error(404, 'not found');

	const view = {
		id: post.id,
		slug: post.slug,
		title: post.title,
		archetype: post.archetype,
		readerSourced: post.readerSourced,
		publishedAt: post.publishedAt,
		tabs: post.tabs,
		frame: post.candidates?.frame ?? null
	};

	if (url.searchParams.get('view') === 'llm') {
		return { post: view, llm: resolvePostLlmView(post) };
	}
	return { post: view, llm: null };
};
