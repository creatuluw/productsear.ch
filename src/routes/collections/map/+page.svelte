<script lang="ts">
	import LlmDoc from '$lib/components/LlmDoc.svelte';
	import ConstellationMap from '$lib/components/ConstellationMap.svelte';

	let { data } = $props();
</script>

<svelte:head><title>constellation map — productsear.ch</title>
	<meta
		name="description"
		content={`The corpus as a network: ${data.graph.meta.hubs} constellation hubs (archetypes) linked by shared listings, with the newest listings orbiting each. Drag to pan, scroll to zoom.`}
	/>
	<link rel="canonical" href="https://productsear.ch/collections/map" />
	<meta property="og:title" content="constellation map — productsear.ch" />
	<meta
		property="og:description"
		content={`The corpus as a network — ${data.graph.meta.hubs} archetypes, ${data.graph.meta.totalListings} listings, ${data.graph.meta.edges} edges.`}
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://productsear.ch/collections/map" />
	<meta property="og:image" content="https://productsear.ch/api/og/home?v=1" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

{#if data.llm}
	<LlmDoc md={data.llm} />
{:else}
	<h1 class="sr-only">constellation map — the listings as a network</h1>
	<main class="mx-auto max-w-[1400px] px-6 py-10 sm:px-10 lg:px-14">
		<div class="mb-6 flex items-baseline justify-between gap-4">
			<h2 class="text-[2rem] font-semibold leading-none tracking-[-0.025em] text-ink">
				constellation map
			</h2>
			<p class="font-mono text-[11px] text-ink-soft">
				{data.graph.meta.hubs} constellations · {data.graph.meta.totalListings} listings ·
				<a
					href="/collections"
					class="transition-colors duration-150 hover:text-accent"
				>← collections</a
				>
			</p>
		</div>
		<ConstellationMap graph={data.graph} />
	</main>
{/if}
