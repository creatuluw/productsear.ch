import { error } from '@sveltejs/kit';
import { Marked } from 'marked';
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import yaml from 'highlight.js/lib/languages/yaml';
import diff from 'highlight.js/lib/languages/diff';
import markdownLang from 'highlight.js/lib/languages/markdown';
import { getPublishedPostBySlug, blogPostLlmView } from '$lib/server/blog';
import type { PageServerLoad } from './$types';

for (const [name, lang] of [
	['bash', bash],
	['shell', bash],
	['javascript', javascript],
	['js', javascript],
	['typescript', typescript],
	['ts', typescript],
	['html', xml],
	['xml', xml],
	['svelte', xml],
	['css', css],
	['json', json],
	['python', python],
	['py', python],
	['sql', sql],
	['yaml', yaml],
	['yml', yaml],
	['diff', diff],
	['markdown', markdownLang],
	['md', markdownLang]
] as const) {
	hljs.registerLanguage(name, lang);
}

// Dedicated Marked instance (the global one belongs to the LlmDoc machine view)
// with server-side highlight.js so the HTML ships highlighted.
const md = new Marked({ gfm: true, breaks: false });
md.use({
	renderer: {
		code(token) {
			const lang = (token.lang ?? '').split(/\s+/)[0];
			const escaped = token.text
				.replace(/&/g, '&amp;')
				.replace(/</g, '&lt;')
				.replace(/>/g, '&gt;');
			const body =
				lang && hljs.getLanguage(lang)
					? hljs.highlight(token.text, { language: lang }).value
					: escaped;
			const cls = lang ? ` class="hljs language-${lang}"` : '';
			return `<pre><code${cls}>${body}</code></pre>`;
		}
	}
});

export const load: PageServerLoad = async ({ url, params }) => {
	const post = getPublishedPostBySlug(params.slug);
	if (!post) throw error(404, 'Post not found');

	if (url.searchParams.get('view') === 'llm') {
		return { post: { ...post, html: '' }, llm: blogPostLlmView(post) };
	}

	return {
		post: { ...post, html: md.parse(post.content, { async: false }) },
		llm: null
	};
};
