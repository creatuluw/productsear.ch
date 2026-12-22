import { getPublishedPosts, blogLlmView } from '$lib/server/blog';
import type { PageServerLoad } from './$types';

// Blog front — the index of published posts at /blog. Repo markdown, bundled
// with the build (docs/adr/0002); publication is the isPublic() check at
// request time (docs ADR: published !== false && date <= now).
export const load: PageServerLoad = async ({ url }) => {
	const posts = getPublishedPosts();

	if (url.searchParams.get('view') === 'llm') {
		return {
			posts: posts.map((p) => ({
				slug: p.slug,
				title: p.title,
				description: p.description,
				date: p.date,
				categories: p.categories,
				tags: p.tags,
				image: p.image,
				readingTime: p.readingTime
			})),
			llm: blogLlmView(posts)
		};
	}

	return {
		posts: posts.map((p) => ({
			slug: p.slug,
			title: p.title,
			description: p.description,
			date: p.date,
			categories: p.categories,
			tags: p.tags,
			image: p.image,
			readingTime: p.readingTime
		})),
		llm: null
	};
};
