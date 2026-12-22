<script lang="ts">
	import type { PageData } from './$types';
	import LlmDoc from '$lib/components/LlmDoc.svelte';
	import JsonLd from '$lib/components/JsonLd.svelte';
	import { page } from '$app/state';

	let { data }: { data: PageData } = $props();

	const post = $derived(data.post);
	const ORIGIN = 'https://productsear.ch';

	function fmt(date: string) {
		return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
	}

	// copy buttons on every code block (mirrors the reference blog)
	$effect(() => {
		if (data.llm) return;
		const pres = document.querySelectorAll<HTMLPreElement>('article pre');
		const cleanups: (() => void)[] = [];
		for (const pre of pres) {
			if (pre.querySelector('.copy-button')) continue;
			pre.classList.add('code-block-wrapper');
			const button = document.createElement('button');
			button.type = 'button';
			button.className = 'copy-button';
			button.setAttribute('aria-label', 'copy code');
			button.innerHTML =
				'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
			const onClick = () => {
				const code = pre.querySelector('code')?.textContent ?? '';
				navigator.clipboard.writeText(code).then(() => {
					button.classList.add('copied');
					setTimeout(() => button.classList.remove('copied'), 1600);
				});
			};
			button.addEventListener('click', onClick);
			pre.appendChild(button);
			cleanups.push(() => button.removeEventListener('click', onClick));
		}
		return () => cleanups.forEach((fn) => fn());
	});

	const structuredData = $derived({
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		headline: post.title,
		description: post.description,
		...(post.image ? { image: `${ORIGIN}${post.image}` } : {}),
		datePublished: post.date,
		...(post.updated ? { dateModified: post.updated } : {}),
		author: { '@type': 'Person', name: post.author ?? 'Patrick Tehubijuluw' },
		mainEntityOfPage: `${ORIGIN}/blog/posts/${post.slug}`
	});
</script>

<svelte:head>
	<title>{post.title} — productsear.ch blog</title>
	<meta name="description" content={post.description} />
	<link rel="canonical" href={`${ORIGIN}/blog/posts/${post.slug}`} />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={post.title} />
	<meta property="og:description" content={post.description} />
	<meta property="og:url" content={`${ORIGIN}/blog/posts/${post.slug}`} />
	<meta property="og:image" content={post.image ? `${ORIGIN}${post.image}` : `${ORIGIN}/api/og/home?v=1`} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={post.title} />
	<meta name="twitter:description" content={post.description} />
	<link rel="alternate" type="application/rss+xml" title="Blog — productsear.ch" href="/blog/feed.xml" />
</svelte:head>

{#if data.llm}
	<LlmDoc md={data.llm} />
{:else}
	<main class="mx-auto w-full max-w-[860px] min-w-0 px-5 pb-24 pt-10 sm:px-8">
		<nav class="font-mono text-[12px] text-ink-faint" aria-label="breadcrumb">
			<a href="/blog" class="underline underline-offset-2 transition-colors hover:text-accent">blog</a>
			<span aria-hidden="true"> / </span>
			<span>{post.categories[0] ?? 'post'}</span>
		</nav>

		<article>
			<header class="mt-8 max-w-[68ch]">
				<p class="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-faint">
					<time datetime={post.date}>{fmt(post.date)}</time>
					{#if post.updated}
						<span aria-hidden="true"> · </span>
						updated <time datetime={post.updated}>{fmt(post.updated)}</time>
					{/if}
					<span aria-hidden="true"> · </span>
					{post.readingTime} min read
					{#if post.author}
						<span aria-hidden="true"> · </span>
						{post.author}
					{/if}
				</p>
				<h1 class="mt-4 text-[30px] font-semibold leading-tight tracking-tight text-ink sm:text-[38px]">
					{post.title}
				</h1>
				{#if post.description}
					<p class="mt-4 text-[17px] leading-relaxed text-ink-soft">{post.description}</p>
				{/if}
				{#if post.image}
					<img
						src={post.image}
						alt="Cover for {post.title}"
						width="1200"
						height="630"
						class="mt-8 w-full rounded-[var(--radius)] border border-ink/10"
					/>
				{/if}
			</header>

			<!-- markdown is parsed server-side from committed repo files -->
			<div class="md mt-10 max-w-[68ch]">
				{@html post.html}
			</div>

			<footer class="mt-14 max-w-[68ch] border-t border-ink/10 pt-6">
				<div class="flex flex-wrap items-center gap-2">
					{#each post.categories as c (c)}
						<a
							href="/blog?category={encodeURIComponent(c)}"
							class="rounded-full border border-ink/15 px-2.5 py-1 font-mono text-xs text-accent transition-colors hover:border-accent"
						>{c}</a>
					{/each}
					{#each post.tags as t (t)}
						<a
							href="/blog?tag={encodeURIComponent(t)}"
							class="rounded-full border border-ink/15 px-2.5 py-1 font-mono text-xs text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
						>#{t}</a>
					{/each}
				</div>
				<p class="mt-6 font-mono text-[12px] text-ink-faint">
					<a
						href="{page.url.pathname}?view=llm"
						class="underline underline-offset-2 transition-colors hover:text-accent"
					>read as markdown (?view=llm)</a>
					<span aria-hidden="true"> · </span>
					<a href="/blog" class="underline underline-offset-2 transition-colors hover:text-accent">all posts</a>
				</p>
			</footer>
		</article>
	</main>

	<JsonLd data={structuredData} />
{/if}

<style>
	/* hljs token colors on top of app.css's pre styling — dark-theme aware */
	:global(pre) {
		position: relative;
	}
	:global(.copy-button) {
		position: absolute;
		top: 0.6rem;
		right: 0.6rem;
		display: flex;
		align-items: center;
		padding: 0.35rem;
		border: 1px solid rgb(255 255 255 / 0.15);
		border-radius: var(--radius);
		background: rgb(255 255 255 / 0.08);
		color: var(--pre-fg);
		cursor: pointer;
		opacity: 0;
		transition:
			opacity 0.15s ease,
			background 0.15s ease;
	}
	:global(pre:hover .copy-button),
	:global(.copy-button:focus-visible),
	:global(.copy-button.copied) {
		opacity: 1;
	}
	:global(.copy-button:hover) {
		background: rgb(255 255 255 / 0.18);
	}
	:global(.md .hljs-keyword),
	:global(.md .hljs-selector-tag),
	:global(.md .hljs-literal),
	:global(.md .hljs-section) {
		color: oklch(0.72 0.14 300);
	}
	:global(.md .hljs-string),
	:global(.md .hljs-attr),
	:global(.md .hljs-addition) {
		color: oklch(0.75 0.12 150);
	}
	:global(.md .hljs-title),
	:global(.md .hljs-name),
	:global(.md .hljs-function) {
		color: oklch(0.78 0.11 250);
	}
	:global(.md .hljs-number),
	:global(.md .hljs-symbol),
	:global(.md .hljs-bullet) {
		color: oklch(0.8 0.1 70);
	}
	:global(.md .hljs-comment),
	:global(.md .hljs-quote),
	:global(.md .hljs-deletion) {
		color: oklch(0.62 0.01 165);
		font-style: italic;
	}
	:global(.md img) {
		max-width: 100%;
		height: auto;
		border-radius: var(--radius);
	}
</style>
