<script lang="ts">
	import { ExternalLink } from 'lucide-svelte';
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import LlmDoc from '$lib/components/LlmDoc.svelte';
	import WaveLoader from '$lib/components/WaveLoader.svelte';
	import InfoTip from '$lib/components/InfoTip.svelte';
	import JsonLd from '$lib/components/JsonLd.svelte';

	let { data } = $props();

	// structured data: WebSite + SearchAction (sitelinks searchbox) + WebApplication
	const homeJsonLd = {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebSite',
				'@id': 'https://productsear.ch/#website',
				url: 'https://productsear.ch/',
				name: 'productsear.ch',
				description:
					'Semantic search over a curated corpus of developer tools, digital products and open-source projects.',
				potentialAction: {
					'@type': 'SearchAction',
					target: {
						'@type': 'EntryPoint',
						urlTemplate: 'https://productsear.ch/?q={search_term_string}'
					},
					'query-input': 'required name=search_term_string'
				}
			},
			{
				'@type': 'WebApplication',
				'@id': 'https://productsear.ch/#app',
				name: 'productsear.ch',
				url: 'https://productsear.ch/',
				applicationCategory: 'SearchApplication',
				operatingSystem: 'Web',
				description:
					'Natural-language search over a curated corpus of developer tools, digital products and open-source projects.',
				offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
			}
		]
	};

	type SearchResult = {
		id: number;
		title: string;
		url: string;
		domain: string | null;
		snippet: string;
		purpose: string | null;
		tags: string | null;
		rerankScore: number | null;
		dateAdded: string | null;
	};

	const initialQ = page.url.searchParams.get('q') ?? '';
	const initialPage = Math.max(1, Number(page.url.searchParams.get('page') ?? 1) || 1);
	let query = $state(initialQ);
	let synced = { q: initialQ, page: initialQ ? initialPage : 1 };

	let results = $state<SearchResult[]>([]);
	let closeResults = $state<SearchResult[]>([]);
	let total = $state(0);
	let closeTotal = $state(0);
	let pageNum = $state(initialQ ? initialPage : 1);
	let poolLimited = $state(false);
	let loading = $state(false);
	let tookMs = $state<number | null>(null);
	let error_ = $state('');
	// system drawer: engine-room readout (vital signs + retrieval method) —
	// auto-opens while a search executes, auto-hides when results are returned
	let drawerOpen = $state(false);
	let searchEl: HTMLTextAreaElement | null = $state(null);
	let showLlmModal = $state(false);
	let llmCopied = $state(false);

	const llmPrompt = `I want you to help me search productsear.ch — a semantic search engine over 4800+ curated developer tools, digital products and open-source projects. Every listing has purpose, how-to, and when-to-use metadata so you can judge fit without opening the link.

API endpoint: GET https://productsear.ch/api/search?q={2-4 word noun phrase}&format=md

Before searching, ask me: "Do you want to tell me a bit more about what you're looking for, or should I just search with our current context?"
If I give you context (my stack, team, constraints), use it to refine the search queries. If not, search with my keywords as-is.

After searching, present results as:
- Title + URL
- Purpose (1 line from the metadata)
- Why it fits (or doesn't) my situation

If nothing good comes up, refine the query and search again. Don't settle for the first result page.`;

	function copyLlmPrompt() {
		navigator.clipboard.writeText(llmPrompt).then(() => {
			llmCopied = true;
			setTimeout(() => (llmCopied = false), 2000);
		});
	}

	let debounce: ReturnType<typeof setTimeout> | null = null;
	let reduceMotion = $state(false);

	$effect(() => {
		if (typeof window === 'undefined') return;
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		reduceMotion = mq.matches;
		const update = () => (reduceMotion = mq.matches);
		mq.addEventListener('change', update);
		return () => mq.removeEventListener('change', update);
	});

	const examples = ['url to markdown', 'ocr pdf', 'agent framework', 'video editing tool'];

	// teach the interface: real queries this corpus can answer — kept from the corpus's own lore
	function syncUrl(push: boolean) {
		const q = query.trim();
		const p = new URLSearchParams();
		if (q) {
			p.set('q', q);
			if (pageNum > 1) p.set('page', String(pageNum));
		}
		if (q === synced.q && (q === '' || pageNum === synced.page)) return;
		synced = { q, page: q ? pageNum : 1 };
		const qs = p.toString();
		goto(qs ? `/?${qs}` : '/', { replaceState: !push, noScroll: true, keepFocus: true });
	}

	async function runSearch(push = false) {
		syncUrl(push);
		const q = query.trim();
		if (!q) {
			results = [];
			closeResults = [];
			total = 0;
			closeTotal = 0;
			tookMs = null;
			return;
		}
		if (q.length < 3) { results = []; closeResults = []; total = 0; closeTotal = 0; return; }
		loading = true;
		error_ = '';
		// the drawer stays closed during a search; the wave loader in the results
		// area carries the busy signal instead
		try {
			const res = await fetch(
				`/api/search?q=${encodeURIComponent(q)}&page=${pageNum}&src=web`
			);
			if (!res.ok) throw new Error(await res.text());
			const data = (await res.json()) as {
				results: SearchResult[];
				closeResults?: SearchResult[];
				closeTotal?: number;
				total: number;
				page: number;
				poolLimited: boolean;
				tookMs: number;
			};
			results = data.results;
			closeResults = data.closeResults ?? [];
			total = data.total;
			closeTotal = data.closeTotal ?? 0;
			poolLimited = data.poolLimited;
			tookMs = data.tookMs;
		} catch (e) {
			error_ = e instanceof Error ? e.message : String(e);
			results = [];
			closeResults = [];
		} finally {
			loading = false;
			drawerOpen = false;
		}
	}

	function onInput() {
		if (debounce) clearTimeout(debounce);
		if (query.trim().length >= 3) loading = true;
		else loading = false;
		pageNum = 1;
		debounce = setTimeout(() => runSearch(), 500);
	}

	function autoGrow(el: HTMLTextAreaElement) {
		el.style.height = 'auto';
		const cs = getComputedStyle(el);
		const lineH = parseFloat(cs.lineHeight) || 28;
		const padV = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
		const maxH = Math.ceil(lineH * 10 + padV); // cap = 10 rows: scrollbar never shows before that
		el.style.maxHeight = maxH + 'px';
		el.style.height = Math.min(el.scrollHeight, maxH) + 'px';
		el.style.overflowY = el.scrollHeight > maxH ? 'auto' : 'hidden';
	}

	function onSubmit(e: SubmitEvent) {
		e.preventDefault();
		pageNum = 1;
		runSearch(true);
	}

	function pickExample(ex: string) {
		query = ex;
		pageNum = 1;
		runSearch(true);
	}

	function setPage(n: number, e: MouseEvent) {
		e.preventDefault();
		pageNum = n;
		runSearch(true);
		// jump straight to the top so the latency gauge (wave loader) is in view while the page loads
		window.scrollTo({ top: 0, behavior: 'auto' });
	}

	// back/forward: adopt params from history and re-run
	$effect(() => {
		const q = page.url.searchParams.get('q') ?? '';
		const p = Math.max(1, Number(page.url.searchParams.get('page') ?? 1) || 1);
		if (q === synced.q && (q === '' || p === synced.page)) return;
		synced = { q, page: q ? p : 1 };
		query = q;
		pageNum = q ? p : 1;
		results = [];
		closeResults = [];
		closeTotal = 0;
		tookMs = null;
		error_ = '';
		if (q) runSearch();
	});

	onMount(() => {
		if (query.trim()) {
			runSearch();
			if (searchEl) autoGrow(searchEl);
		}
	});

	// ts_headline often echoes the title back; showing both is noise.
	// Suppress the snippet when it largely duplicates the title.
	function snippetOf(r: SearchResult): string {
		const strip = (t: string) => t.replace(/<[^>]+>/g, '').toLowerCase();
		const snip = strip(r.snippet);
		const title = strip(r.title);
		if (!snip) return '';
		if (title.includes(snip.slice(0, 40)) || snip.includes(title.slice(0, 40))) return '';
		return r.snippet;
	}

	function host(url: string): string {
		try {
			return new URL(url).host;
		} catch {
			return url;
		}
	}

	function fmtSynced(iso: string | null): string {
		if (!iso) return '—';
		const d = new Date(iso);
		if (Number.isNaN(d.getTime())) return '—';
		return `${String(d.getUTCFullYear())}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
	}

	// click outside the drawer (or on its corner chip) closes it
	function onDocClick(e: MouseEvent) {
		if (!drawerOpen) return;
		const t = e.target as HTMLElement | null;
		if (t && t.closest('#system-drawer, [data-system-chip]')) return;
		drawerOpen = false;
	}

	const totalPages = $derived(Math.max(1, Math.ceil(total / 20)));

	const rowIn = (i: number) => ({
		y: reduceMotion ? 0 : 8,
		duration: reduceMotion ? 0 : 180,
		delay: reduceMotion ? 0 : Math.min(i * 35, 280),
		easing: cubicOut
	});
</script>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape') drawerOpen = false; }} onclick={onDocClick} />

<svelte:head>
	<title>productsear.ch — semantic tool search</title>
	<meta
		name="description"
		content={`Semantic search over ${data.bookmarkCount.toLocaleString('en-US')} hand-picked developer tools, digital products and open-source projects. Describe the problem — get listings that solve it, each with purpose, how and when metadata.`}
	/>
	<link rel="canonical" href="https://productsear.ch/" />
	<meta property="og:title" content="productsear.ch — semantic tool search" />
	<meta
		property="og:description"
		content="Describe the problem you are trying to solve — the corpus answers with listings that solve it."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://productsear.ch/" />
	<meta property="og:image" content="https://productsear.ch/api/og/home?v=1" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
	<JsonLd data={homeJsonLd} />
</svelte:head>

{#if data.llm}
		<LlmDoc md={data.llm} />
	{:else}
	<h1 class="sr-only">productsear.ch — semantic tool search</h1>
	<!-- Two-state page: no query = the catalog hero (promise, boxed centered search,
		pills, vitals, drum). Any query morphs the same input into the original
		full-width underline and restores the original two-column result rows. -->
	<main class="mx-auto w-full max-w-[1200px] px-6 pb-16 sm:px-10 lg:px-14">
		<form onsubmit={onSubmit} role="search" class={query ? 'pt-10' : 'pt-14 sm:pt-20'}>
			{#if !query}
				<!-- work with LLM — centered above the promise -->
				<div class="mx-auto mb-6 flex justify-center">
					<button
						type="button"
						onclick={() => (showLlmModal = true)}
						class="group flex items-center gap-2 rounded-full border border-ink/12 px-3.5 py-1.5 font-mono text-[13px] text-ink-soft transition-colors duration-150 hover:border-accent hover:text-accent"
					>
						<span class="text-[14px]">✦</span>
						work with LLM
					</button>
				</div>
				<h2
					class="mx-auto max-w-[19ch] text-balance text-center text-4xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-5xl"
				>
					Describe the problem. Get listings that solve it.
				</h2>
				<p class="mx-auto mt-4 max-w-[52ch] text-center text-[15px] leading-relaxed text-ink-soft">
					Semantic search over {data.bookmarkCount.toLocaleString('en-US')} hand-picked developer tools, digital products and open-source projects.
				</p>
			{/if}
			<!-- the morph: one element, two shapes. Hero = boxed, centered, 640px.
				Searching = the original full-width blue underline. -->
			<div class="morph-box relative mx-auto mt-8 {query ? 'max-w-none' : 'max-w-[640px]'}">
				<textarea
					bind:this={searchEl}
					bind:value={query}
					oninput={(e) => { query = e.currentTarget.value; onInput(); autoGrow(e.currentTarget); }}
					onfocus={(e) => autoGrow(e.currentTarget)}
					placeholder="search the listings — problem shape, not sentences"
					autocomplete="off"
					spellcheck="false"
					rows="1"
					class="morph-input w-full resize-none overflow-y-hidden bg-transparent pr-10 font-medium tracking-[-0.01em] text-ink outline-none focus-visible:outline-none placeholder:text-ink-faint/70 {query
						? 'rounded-none border-0 border-b-2 border-ink px-0 py-3 text-2xl focus:border-accent'
						: 'rounded-[var(--radius)] border border-ink/25 px-5 py-3.5 text-lg focus:border-b-2 focus:border-b-accent'}"
					style="caret-color: var(--color-accent); min-height: 3.5rem;"
				/>
				{#if query}
					<button
						type="button"
						aria-label="clear query"
						onclick={() => {
							query = '';
							pageNum = 1;
							runSearch(true);
							if (searchEl) autoGrow(searchEl);
						}}
						class="hit absolute right-0 top-1/2 -translate-y-1/2 p-2 font-mono text-lg text-ink-faint transition-colors hover:text-ink"
					>×</button>
				{/if}
			</div>
			{#if !query}
				<div class="mx-auto mt-5 flex max-w-[640px] flex-wrap justify-center gap-2">
					{#each examples as ex (ex)}
						<button
							onclick={() => pickExample(ex)}
							class="hit rounded-full border border-ink/12 px-3 py-1.5 font-mono text-[13px] text-ink-soft transition-colors duration-150 hover:border-ink/35 hover:text-ink"
						>
							{ex}
						</button>
					{/each}
				</div>
				{#if data.llmActivity?.length}
					<div class="mt-4 flex items-center justify-center gap-2 font-mono text-[11px] text-ink-faint">
						<span class="inline-block h-2 w-2 animate-pulse rounded-full bg-accent"></span>
						{data.llmActivity.length} LLM search{data.llmActivity.length === 1 ? '' : 'es'} recently
					</div>
				{/if}
			{/if}
		</form>

		{#if error_}
			<div class="mx-auto mt-8 max-w-[640px] rounded-[var(--radius)] border border-danger/25 bg-danger/[0.06] px-4 py-3 text-sm text-danger">
				{error_}
			</div>
		{/if}

		<!-- searching state: the original instrument layout -->
		{#if query}
			{#if query && tookMs !== null && !loading}
				<p class="mb-3 mt-2 break-words font-mono text-[11px] text-ink-soft">
					{total === 0
						? 'no strong matches'
						: `${total} strong match${total === 1 ? '' : 'es'}${poolLimited ? ' · candidate pool exhausted' : ' · stopped at the quality floor'}${closeTotal > 0 ? ` · +${closeTotal} close` : ''}`}
					{#if tookMs !== null}<span class="text-ink-faint"> · {tookMs}ms</span>{/if}
				</p>
			{/if}

			{#if loading && results.length === 0}
				<!-- the wave gauge takes the stage while the first page is in flight -->
				<div class="mt-10 flex items-center justify-center text-3xl tracking-[0.3em]">
					<WaveLoader />
				</div>
			{:else if results.length > 0}
				<ul class="grid grid-cols-1 gap-x-12 xl:grid-cols-2">
					{#each results as r, i (r.id)}
						<li
							transition:fly={rowIn(i)}
							class="group grid grid-cols-[2rem_1fr_auto] gap-4 rounded-[var(--radius)] border-t border-ink/10 px-3 py-5 transition-colors duration-150 hover:bg-ink/[0.018]"
						>
							<span class="pt-1 font-mono text-[11px] text-ink-faint">
								{String((pageNum - 1) * 20 + i + 1).padStart(2, '0')}
							</span>
							<div class="min-w-0">
								<a href={r.url} target="_blank" rel="noopener" class="block">
									<span class="font-mono text-[11px] uppercase tracking-[0.06em] text-accent">
										{r.domain ?? host(r.url)}
									</span>
									{#if r.dateAdded}
										<span class="ml-2 font-mono text-[10px] text-ink-faint">{new Date(r.dateAdded).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
									{/if}
									<h3
										class="mt-0.5 break-words font-semibold tracking-[-0.01em] text-ink transition-colors duration-150 group-hover:text-accent"
									>
										{r.title}
									</h3>
								</a>
								{#if snippetOf(r)}
									<p class="mt-1.5 break-words text-[15px] leading-relaxed text-ink-soft snippet">
										{@html snippetOf(r)}
									</p>
								{/if}
								{#if r.purpose}
									<p class="mt-1 break-words text-[13px] italic text-ink-faint">{r.purpose}</p>
								{/if}
								{#if r.tags}
									<div class="mt-2.5 flex flex-wrap gap-1.5">
										{#each r.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 6) as tag, ti (tag + ti)}
											<span
												class="rounded border border-ink/10 px-1.5 py-0.5 font-mono text-[10.5px] text-ink-faint"
												>{tag}</span
											>
										{/each}
									</div>
								{/if}
							</div>
							<span class="pt-1.5 text-right font-mono text-[11px] text-ink-faint">
								{r.rerankScore?.toFixed(2) ?? '—'}
							</span>
						</li>
					{/each}
				</ul>

				{#if totalPages > 1}
					<nav class="mt-8 flex items-center justify-center gap-3 font-mono text-xs" aria-label="pages">
						{#if pageNum > 1}
							<a
								href={`/?q=${encodeURIComponent(query)}${pageNum - 1 > 1 ? `&page=${pageNum - 1}` : ''}`}
								onclick={(e) => setPage(pageNum - 1, e)}
								class="hit rounded border border-ink/15 px-2.5 py-1 text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
							>‹ prev</a>
						{/if}
						<span class="text-ink-faint">page {pageNum} / {totalPages}</span>
						{#if pageNum < totalPages}
							<a
								href={`/?q=${encodeURIComponent(query)}&page=${pageNum + 1}`}
								onclick={(e) => setPage(pageNum + 1, e)}
								class="hit rounded border border-ink/15 px-2.5 py-1 text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
							>next ›</a>
						{/if}
					</nav>
				{/if}

				{#if closeResults.length > 0}
					<!-- close matches: just under the quality floor — shown only when at
						least one strong match exists, so the band never fires on noise -->
					<p class="mt-10 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">
						close matches — just under the quality floor · {closeTotal}
					</p>
					<ul class="mt-1 grid grid-cols-1 gap-x-12 opacity-90 xl:grid-cols-2">
						{#each closeResults as r, i (r.id)}
							<li
								class="group grid grid-cols-[2rem_1fr_auto] gap-4 rounded-[var(--radius)] border-t border-ink/10 px-3 py-5 transition-colors duration-150 hover:bg-ink/[0.018]"
							>
								<span class="pt-1 font-mono text-[11px] text-ink-faint">
									{String(total + i + 1).padStart(2, '0')}
								</span>
								<div class="min-w-0">
									<a href={r.url} target="_blank" rel="noopener" class="block">
										<span class="font-mono text-[11px] uppercase tracking-[0.06em] text-accent">
											{r.domain ?? host(r.url)}
										</span>
										<h3
											class="mt-0.5 break-words font-semibold tracking-[-0.01em] text-ink transition-colors duration-150 group-hover:text-accent"
										>
											{r.title}
										</h3>
									</a>
									{#if snippetOf(r)}
										<p class="mt-1.5 break-words text-[15px] leading-relaxed text-ink-soft snippet">
											{@html snippetOf(r)}
										</p>
									{/if}
									{#if r.purpose}
										<p class="mt-1 break-words text-[13px] italic text-ink-faint">{r.purpose}</p>
									{/if}
								</div>
								<span class="pt-1.5 text-right font-mono text-[11px] text-ink-faint">
									{r.rerankScore?.toFixed(2) ?? '—'}
								</span>
							</li>
						{/each}
					</ul>
				{/if}
			{:else if !loading && total === 0 && tookMs !== null}
				<div class="mt-4 rounded-[var(--radius)] border border-ink/10 bg-surface px-5 py-4">
					<p class="text-[15px] text-ink-soft">
						No strong matches. Rephrase as
						<code class="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-[13px] text-ink">[job-to-be-done] [tech/domain]</code>
						— e.g. <button class="text-accent underline underline-offset-2" onclick={() => pickExample('url to markdown')}>url to markdown</button>
						rather than a full sentence.
					</p>
				</div>
			{/if}
		{:else if !loading && tookMs === null}
			<!-- landing vitals: one honest strip under the promise -->
			<dl class="mx-auto mt-14 grid max-w-[900px] grid-cols-2 gap-px overflow-hidden rounded-[var(--radius)] border border-ink/10 bg-ink/10 sm:grid-cols-4">
				<div class="bg-canvas px-4 py-4 text-center">
					<dd class="font-mono text-xl text-ink">{data.bookmarkCount.toLocaleString()}</dd>
					<dt class="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-faint">listings</dt>
				</div>
				<div class="bg-canvas px-4 py-4 text-center">
					<dd class="font-mono text-xl text-ink">
						<a href="/archive?last=30" class="transition-colors hover:text-accent">+{data.recentCount.toLocaleString()}</a>
					</dd>
					<dt class="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-faint">last 30 days</dt>
				</div>
				<div class="bg-canvas px-4 py-4 text-center">
					<dd class="font-mono text-xl text-ink">{Math.round((data.analyzedCount / Math.max(1, data.bookmarkCount)) * 100)}%</dd>
					<dt class="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-faint">analyzed</dt>
				</div>
				<div class="bg-canvas px-4 py-4 text-center">
					<dd class="font-mono text-xl text-ink">{fmtSynced(data.lastSynced)}</dd>
					<dt class="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-faint">synced</dt>
				</div>
			</dl>

			<!-- the drum: cards under the promise -->
			{#if data.drum?.items?.length}
				<section class="mt-14" in:fly={{ y: 8, duration: 240, delay: 120, easing: cubicOut }}>
					<div class="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
						<p class="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">the drum — latest</p>
						<a href="/feed" class="hit font-mono text-[11px] text-ink-faint transition-colors hover:text-accent">open the drum →</a>
					</div>
					<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
						{#each data.drum.items as card, i (card.id)}
							<div
								in:fly={{ y: 8, duration: 180, delay: 180 + Math.min(i * 60, 240), easing: cubicOut }}
								class="min-w-0 rounded-[10px] border border-ink/10 bg-surface px-5 py-4 transition-colors duration-150 hover:border-ink/25"
							>
								<span class="rounded-full border border-ink/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft">
									{card.typeName}
								</span>
								<h3 class="mt-2.5 break-words text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink">
									{#if card.listingId}
										<a href={`/listings/${card.listingId}`} class="transition-colors duration-150 hover:text-accent">{card.headline}</a>
									{:else}
										{card.headline}
									{/if}
								</h3>
								{#if card.standfirst}
									<p class="mt-1.5 line-clamp-2 break-words text-[13px] leading-relaxed text-ink-soft">{card.standfirst}</p>
								{/if}
							</div>
						{/each}
					</div>
				</section>
			{/if}
		{/if}
	</main>

	<!-- system drawer: the engine-room readout — vital signs + retrieval method.
		Opens while a search executes, hides when results return; the corner chip
		reopens it anytime. -->
	{#if drawerOpen}
		<aside
			id="system-drawer"
			role="region"
			aria-label="system readout"
			transition:fly={{ y: reduceMotion ? 0 : 80, duration: reduceMotion ? 0 : 220, easing: cubicOut }}
			class="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-canvas shadow-[0_-6px_24px_color-mix(in_oklab,var(--ink)_12%,transparent)]"
		>
			<div class="mx-auto max-w-[1200px] px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 sm:px-10 lg:px-14">
				<div class="flex items-center justify-between">
					<p class="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">system</p>
					<button
						type="button"
						onclick={() => (drawerOpen = false)}
						aria-label="close system readout"
						class="hit flex h-7 w-7 items-center justify-center rounded-full border border-ink/15 font-mono text-base leading-none text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
					>×</button>
				</div>

				<p class="mt-3 mb-6 font-mono text-[11px] text-ink-faint">
					<InfoTip text="Hybrid retrieval: vector similarity over Voyage embeddings fused with Postgres full-text match — reciprocal rank fusion merges both rankings." align="left">semantic + full-text</InfoTip>
					<span class="mx-1.5">·</span>
					<InfoTip text="Top candidates are re-scored against your query by a cross-encoder (Voyage rerank-2.5-lite) for the final ordering.">cross-encoder reranked</InfoTip>
					<span class="mx-1.5">·</span>
					<InfoTip text="Results below a calibrated relevance floor (0.45) are dropped as noise — counts are honest, never padded.">relevance-floored</InfoTip>
				</p>
			</div>
		</aside>
	{:else}
		<button
			type="button"
			data-system-chip
			onclick={() => (drawerOpen = true)}
			aria-expanded={drawerOpen}
			aria-controls="system-drawer"
			class="hit fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-30 flex items-center gap-1.5 rounded-full border border-ink/15 bg-canvas/90 px-3 py-1.5 font-mono text-[11px] text-ink-soft backdrop-blur transition-colors hover:border-ink/40 hover:text-ink"
		>
			system <span aria-hidden="true">▴</span>
		</button>
	{/if}{/if}

	<!-- LLM activity feed -->
	{#if !query && data.llmActivity?.length}
		<div class="mx-auto mt-8 max-w-[640px] px-4">
			<p class="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">agents searching now</p>
			<div class="mt-2 space-y-1">
				{#each data.llmActivity as act (act.created_at)}
					<div class="flex items-center gap-2 text-[13px] text-ink-faint">
						<span class="inline-block h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-accent/60"></span>
						<span class="min-w-0 flex-1 truncate">{act.query}</span>
						<span class="shrink-0 font-mono text-[10px]">{act.results} results</span>
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<!-- work-with-LLM modal -->
	{#if showLlmModal}
		<button type="button" class="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm" onclick={() => (showLlmModal = false)} aria-label="close modal"></button>
		<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
			<div class="w-full max-w-[760px] rounded-xl border border-ink/15 bg-surface p-7 shadow-xl">
				<div class="flex items-center justify-between">
					<h2 class="font-mono text-sm font-semibold text-ink">work with LLM</h2>
					<button type="button" onclick={() => (showLlmModal = false)} class="text-ink-faint transition-colors hover:text-ink">✕</button>
				</div>
				<p class="mt-2 text-[13px] leading-relaxed text-ink-soft">Copy this prompt into your LLM - it will search this site via the API and present the best matches for your problem.</p>
				<div class="mt-4 rounded-lg border border-ink/15 bg-canvas p-5">
					<pre class="max-h-[440px] overflow-y-auto whitespace-pre-wrap font-mono text-[12.5px] leading-relaxed text-ink-soft">{llmPrompt}</pre>
				</div>
				<div class="mt-4 flex items-center gap-3">
					<button type="button" onclick={copyLlmPrompt} class="rounded-md bg-ink px-4 py-2 font-mono text-xs font-semibold text-canvas transition-colors hover:bg-ink/80">{llmCopied ? 'copied ✓' : 'copy prompt'}</button>
					<a href="/skill.md" target="_blank" rel="noopener" class="font-mono text-[11px] text-ink-faint transition-colors hover:text-accent">full usage guide →</a>
				</div>
			</div>
		</div>
	{/if}

	<style>
	/* the hero-to-instrument morph: width, size and padding ease; the underline
		color keeps its own quicker ease. Motion is off entirely when the visitor
		prefers reduced motion. */
	.morph-box {
		transition: max-width 260ms cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	.morph-input {
		transition:
			padding 260ms cubic-bezier(0.2, 0.7, 0.2, 1),
			font-size 260ms cubic-bezier(0.2, 0.7, 0.2, 1),
			border-color 200ms ease;
	}
	@media (prefers-reduced-motion: reduce) {
		.morph-box,
		.morph-input {
			transition: none;
		}
	}
	.snippet :global(mark) {
		background: color-mix(in oklab, var(--color-signal) 22%, transparent);
		color: var(--color-ink);
		border-radius: 2px;
		padding: 0 1px;
	}
</style>
