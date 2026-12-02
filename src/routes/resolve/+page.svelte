<script lang="ts">
	import { ARCHETYPE_BY_SLUG } from '$lib/archetypes';
	import LlmDoc from '$lib/components/LlmDoc.svelte';
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';

	let { data } = $props();

	const fmtDate = (iso: string | null) =>
		iso
			? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
			: '';
</script>

<svelte:head><title>resolve — weekly problems, solved in public · productsear.ch</title>
	<meta
		name="description"
		content="One real problem every week: an intro and synopsis, solution paths from the collection, a copy-paste spec for your LLM, and a grilling prompt to wire in your own situation."
	/>
	<link rel="canonical" href="https://productsear.ch/resolve" />
	<link rel="alternate" type="application/rss+xml" title="Resolve — productsear.ch" href="/resolve.xml" />
</svelte:head>

{#if data.llm}
	<LlmDoc md={data.llm} />
{:else}
	<div class="inset-x-0 mx-auto w-full max-w-[1100px] px-5 pb-24 pt-10 sm:px-8">
		<!-- masthead -->
		<header class="max-w-[720px]">
			<p class="font-mono text-[12px] uppercase tracking-[0.14em] text-accent">resolve</p>
			<h1 class="mt-3 text-[32px] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[40px]">
				One real problem, every week — solved in public.
			</h1>
			<p class="mt-4 max-w-[62ch] text-[15px] leading-relaxed text-ink-soft">
				Each week we take one problem that needs solving: an intro and synopsis, the ways you
				could solve it with packages and articles from the collection, a high-level spec you can
				feed to any LLM, and a grilling prompt that wires in <em>your</em> situation.
			</p>
		</header>

		<!-- the stream -->
		{#if data.posts.length === 0}
			<div class="mt-14 rounded-[10px] border border-ink/10 bg-surface px-6 py-10 text-center">
				<p class="font-mono text-[13px] uppercase tracking-[0.1em] text-ink-faint">no resolve posts yet</p>
				<p class="mt-2 text-[14px] text-ink-soft">The first weekly problem is being drafted. This hub will fill up.</p>
			</div>
		{:else}
			<ol class="mt-12 space-y-5">
				{#each data.posts as post, i (post.slug)}
					<li in:fly={{ y: 8, duration: 180, delay: Math.min(i * 35, 200), easing: cubicOut }}>
						<a
							href={`/resolve/${post.slug}`}
							class="group block rounded-[10px] border border-ink/10 bg-surface px-6 py-6 transition-colors duration-150 hover:border-ink/25 sm:px-8"
						>
							<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
								<span class="rounded-full border border-ink/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft">
									{ARCHETYPE_BY_SLUG.get(post.archetype)?.name ?? post.archetype}
								</span>
								{#if post.readerSourced}
									<span class="rounded-full border border-accent/40 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-accent">reader-sourced</span>
								{/if}
								<span class="font-mono text-[11px] text-ink-faint">{fmtDate(post.publishedAt)}</span>
							</div>
							<h2 class="mt-3 text-[21px] font-semibold leading-snug tracking-[-0.015em] text-ink transition-colors duration-150 group-hover:text-accent sm:text-[23px]">
								{post.title}
							</h2>
							{#if post.synopsis}
								<p class="mt-2 max-w-[68ch] text-[15px] leading-relaxed text-ink-soft">{post.synopsis}</p>
							{/if}
							<p class="mt-3 font-mono text-[11px] text-ink-faint transition-colors duration-150 group-hover:text-accent">read the problem →</p>
						</a>
					</li>
				{/each}
			</ol>
		{/if}

		<footer class="mt-14 border-t border-ink/10 pt-6">
			<p class="font-mono text-[11px] text-ink-faint">
				<a href="/resolve.xml" class="transition-colors hover:text-accent">rss</a>
				· one problem a week · approve-gated, human-curated
			</p>
		</footer>
	</div>
{/if}
