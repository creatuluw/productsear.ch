import matter from 'gray-matter';

// Blog content is markdown committed to the repo (docs/adr/0002). Posts are
// bundled into the server build via Vite's raw glob — no runtime filesystem
// reads, so adapter-node deployments carry every post with them.
const files = import.meta.glob('../../content/blog/posts/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

export interface BlogPost {
	slug: string;
	title: string;
	description: string;
	date: string;
	updated?: string;
	categories: string[];
	tags: string[];
	image?: string;
	author?: string;
	content: string;
	readingTime: number;
}

function normalizeDate(value: unknown): string {
	if (!value) return '';
	if (value instanceof Date) return value.toISOString();
	return String(value);
}

function slugOf(path: string): string {
	return path.split('/').pop()!.replace(/\.md$/, '');
}

function toPost(path: string, raw: string): BlogPost {
	const { data, content } = matter(raw);
	const slug = slugOf(path);
	const text = content.trim();
	return {
		slug,
		title: String(data.title ?? ''),
		description: String(data.description ?? ''),
		date: normalizeDate(data.date),
		updated: data.updated ? normalizeDate(data.updated) : undefined,
		categories: (Array.isArray(data.categories) ? data.categories : []).map(String),
		tags: (Array.isArray(data.tags) ? data.tags : []).map(String),
		image: data.image ? String(data.image) : undefined,
		author: data.author ? String(data.author) : undefined,
		content: text,
		readingTime: Math.max(1, Math.round(text.split(/\s+/).length / 200))
	};
}

/** A post is public only when published !== false and its date has arrived. */
export function isPublic(post: { date: string; published: boolean }): boolean {
	return post.published && new Date(post.date).getTime() <= Date.now();
}

function readPosts(): BlogPost[] {
	const posts: BlogPost[] = [];
	for (const [path, raw] of Object.entries(files)) {
		try {
			const { data } = matter(raw);
			const published = data.published !== false;
			const date = normalizeDate(data.date);
			if (!isPublic({ date, published })) continue;
			posts.push(toPost(path, raw));
		} catch (e) {
			console.error(`Error parsing blog post ${path}:`, e);
		}
	}
	posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
	return posts;
}

/** All currently public posts, newest first. */
export function getPublishedPosts(): BlogPost[] {
	return readPosts();
}

export function getPublishedPostBySlug(slug: string): BlogPost | undefined {
	return readPosts().find((p) => p.slug === slug);
}

/* ---------- LLM views (?view=llm twins) ---------- */

export function blogLlmView(posts: BlogPost[]): string {
	const lines = [
		'# productsear.ch — blog',
		'',
		'Articles on tools, building and choosing software for knowledge work, written by Patrick Tehubijuluw.',
		'',
		'## Posts',
		'',
		...posts.map(
			(p) =>
				`- [${p.title}](https://productsear.ch/blog/posts/${p.slug}) — ${p.date}${p.description ? `: ${p.description}` : ''}`
		),
		'',
		posts.length === 0 ? '_No published posts yet._' : '',
		`- RSS: https://productsear.ch/blog/feed.xml`,
		`- Writing guide for these posts: https://productsear.ch/blog/skill/`,
		'',
		'Append `?view=llm` to any post URL to get its raw markdown.'
	];
	return lines.filter((l) => l !== '').join('\n');
}

export function blogPostLlmView(post: BlogPost): string {
	return [
		`# ${post.title}`,
		'',
		post.description,
		'',
		`${post.date}${post.updated ? ` · updated ${post.updated}` : ''} · ${post.readingTime} min read`,
		'',
		post.content,
		'',
		'---',
		'',
		'- More posts: https://productsear.ch/blog',
		'- This page as raw markdown: append `?view=llm`'
	].join('\n');
}
