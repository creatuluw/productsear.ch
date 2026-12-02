// Resolve — raw-markdown twins for /resolve and /resolve/[slug] (?view=llm),
// per the house rules: every ?view=llm branch renders a real LLM document with
// no human chrome.

import { ARCHETYPE_BY_SLUG } from '../../archetypes';
import type { ResolvePost } from './types';

const archetypeName = (slug: string) => ARCHETYPE_BY_SLUG.get(slug)?.name ?? slug;

export function resolveHubLlmView(posts: ResolvePost[]): string {
	const list = posts.length
		? posts
				.map(
					(p) =>
						`- [${p.title}](https://productsear.ch/resolve/${p.slug}) — ${archetypeName(p.archetype)}, published ${p.publishedAt?.slice(0, 10) ?? ''}`
				)
				.join('\n')
		: '- (no resolve posts published yet)';
	return `# productsear.ch — Resolve

Weekly problem-solving articles: one real problem per week, its corpus-backed solution paths, a copy-paste spec for your LLM, and a grilling prompt to wire in your own situation.

## Published resolve posts

${list}

## Next steps

- RSS: https://productsear.ch/resolve.xml
- Suggest a problem or a solution idea: the Suggest tab on any resolve post
`;
}

export function resolvePostLlmView(post: ResolvePost): string {
	const t = post.tabs;
	const solutions = (t.solutions?.items ?? [])
		.map((i) => `- [${i.title}](${i.url}) — ${i.note}`)
		.join('\n');
	return `# ${post.title}

> Resolve · ${archetypeName(post.archetype)}${post.readerSourced ? ' · reader-sourced topic' : ''} · https://productsear.ch/resolve/${post.slug}

## 1. The problem

${t.problem?.intro ?? ''}

**Synopsis:** ${t.problem?.synopsis ?? ''}

## 2. Solution paths

${t.solutions?.intro ?? ''}

${solutions}

## 3. The spec (copy-feed this to any LLM)

${t.spec?.body ?? ''}

## 4. Your take (grilling prompt — copy this)

${t['your-take']?.prompt ?? ''}

## 5. Suggest

Suggest a solution idea for this problem, or a future problem to cover: https://productsear.ch/resolve/${post.slug} (Suggest tab)
`;
}
