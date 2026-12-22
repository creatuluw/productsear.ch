<script lang="ts">
	import type { PageData } from './$types';
	import LlmDoc from '$lib/components/LlmDoc.svelte';
	import { page } from '$app/state';

	let { data }: { data: PageData } = $props();

	// client-side category/tag filters, seeded from ?category= / ?tag= links
	let category = $state(page.url.searchParams.get('category') ?? '');
	let tag = $state(page.url.searchParams.get('tag') ?? '');
	const allCategories = $derived([...new Set(data.posts.flatMap((p) => p.categories))].sort());
	const allTags = $derived([...new Set(data.posts.flatMap((p) => p.tags))].sort());
	const filtered = $derived(
		data.posts.filter(
			(p) =>
				(!category || p.categories.includes(category)) &&
				(!tag || p.tags.includes(tag))
		)
	);

	function fmt(date: string) {
		return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
	}
</script>

{#if data.llm}
	<LlmDoc md={data.llm} />
{:else}
	<main class="mx-auto w-full max-w-[1100px] min-w-0 px-5 pb-24 pt-12 sm:px-8">
		<!-- masthead -->
		<header class="border-b border-ink/10 pb-8">
			<p class="font-mono text-[13px] uppercase tracking-[0.1em] text-ink-faint">productsear.ch · blog</p>
			<h1 class="mt-3 font-sans text-[34px] font-semibold leading-tight tracking-tight text-ink sm:text-[44px]">
				On tools, building and choosing software.
			</h1>
			<p class="mt-3 max-w-[62ch] text-[16px] leading-relaxed text-ink-soft">
				Short pieces from behind the scenes of productsear.ch — what we learn
				about tools, search and making things, written to be read, not skimmed.
			</p>
			<a
				href="/blog/feed.xml"
				class="mt-4 inline-block font-mono text-[12px] text-ink-faint underline underline-offset-2 transition-colors hover:text-accent"
			>RSS feed ↗</a>
		</header>

		{#if data.posts.length === 0}
			<p class="py-16 text-center text-[15px] text-ink-faint">No posts yet — the first one is being written.</p>
		{:else}
			<!-- filters -->
			{#if allCategories.length > 0 || allTags.length > 0}
				<div class="flex flex-wrap items-center gap-x-6 gap-y-3 pt-6">
					{#if allCategories.length > 0}
						<div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="filter by category">
							<span class="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">category</span>
							<button
								type="button"
								class="hit rounded-full border px-2.5 py-1 font-mono text-xs transition-colors {!category
									? 'border-ink bg-ink text-canvas'
									: 'border-ink/15 text-ink-soft hover:border-ink/40 hover:text-ink'}"
								onclick={() => (category = '')}>all</button>
							{#each allCategories as c (c)}
								<button
									type="button"
									class="hit rounded-full border px-2.5 py-1 font-mono text-xs transition-colors {category === c
										? 'border-ink bg-ink text-canvas'
										: 'border-ink/15 text-ink-soft hover:border-ink/40 hover:text-ink'}"
									onclick={() => (category = category === c ? '' : c)}>{c}</button>
							{/each}
						</div>
					{/if}
					{#if allTags.length > 0}
						<div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="filter by tag">
							<span class="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">tag</span>
							{#each allTags as t (t)}
								<button
									type="button"
									class="hit rounded-full border px-2.5 py-1 font-mono text-xs transition-colors {tag === t
										? 'border-ink bg-ink text-canvas'
										: 'border-ink/15 text-ink-soft hover:border-ink/40 hover:text-ink'}"
									onclick={() => (tag = tag === t ? '' : t)}>#{t}</button>
							{/each}
						</div>
					{/if}
				</div>
			{/if}

			<!-- article list -->
			<div class="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2">
				{#each filtered as post (post.slug)}
					<article class="group">
						<a href="/blog/posts/{post.slug}" class="block">
							{#if post.image}
								<img
									src={post.image}
									alt="Cover for {post.title}"
									width="1200"
									height="630"
									loading="lazy"
									class="aspect-[1200/630] w-full rounded-[var(--radius)] border border-ink/10 object-cover"
								/>
							{:else}
								<div class="aspect-[1200/630] w-full rounded-[var(--radius)] border border-ink/10 bg-surface"></div>
							{/if}
							<h2 class="mt-4 text-[20px] font-semibold leading-snug tracking-tight text-ink transition-colors group-hover:text-accent">
								{post.title}
							</h2>
							{#if post.description}
								<p class="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">{post.description}</p>
							{/if}
							<div class="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-ink-faint">
								<time datetime={post.date}>{fmt(post.date)}</time>
								<span aria-hidden="true">·</span>
								<span>{post.readingTime} min read</span>
								{#each post.categories as c (c)}
									<span class="text-accent">{c}</span>
								{/each}
								{#each post.tags as t (t)}
									<span>#{t}</span>
								{/each}
							</div>
						</a>
					</article>
				{:else}
					<p class="py-8 text-[15px] text-ink-faint sm:col-span-2">No posts match the selected filters.</p>
				{/each}
			</div>
		{/if}
	</main>
{/if}
