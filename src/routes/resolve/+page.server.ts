import { listPublishedPosts } from '$lib/server/resolve/queries';
import { resolveHubLlmView } from '$lib/server/resolve/llm';
import type { PageServerLoad } from './$types';

// Resolve hub — the soft-launch index of weekly problem-solving articles.
// Publishing is lazy here: the load calls publishDuePosts() so an approved
// article goes live on its Monday slot even if the scheduler hiccuped.
export const load: PageServerLoad = async ({ url }) => {
	const posts = await listPublishedPosts(50);

	if (url.searchParams.get('view') === 'llm') {
		return {
			posts: posts.map((p) => ({
				slug: p.slug,
				title: p.title,
				archetype: p.archetype,
				publishedAt: p.publishedAt,
				readerSourced: p.readerSourced,
				synopsis: p.tabs.problem?.synopsis ?? ''
			})),
			llm: resolveHubLlmView(posts)
		};
	}

	return {
		posts: posts.map((p) => ({
			slug: p.slug,
			title: p.title,
			archetype: p.archetype,
			publishedAt: p.publishedAt,
			readerSourced: p.readerSourced,
			synopsis: p.tabs.problem?.synopsis ?? ''
		})),
		llm: null
	};
};
