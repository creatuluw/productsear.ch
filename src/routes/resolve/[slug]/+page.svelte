<script lang="ts">
	import { ARCHETYPE_BY_SLUG } from '$lib/archetypes';
	import LlmDoc from '$lib/components/LlmDoc.svelte';
	import { onMount, onDestroy } from 'svelte';

	let { data } = $props();

	type TabKey = 'problem' | 'solutions' | 'spec' | 'your-take' | 'suggest';
	const TABS: Array<{ key: TabKey; label: string }> = [
		{ key: 'problem', label: 'the problem' },
		{ key: 'solutions', label: 'solution paths' },
		{ key: 'spec', label: 'the spec' },
		{ key: 'your-take', label: 'your take' },
		{ key: 'suggest', label: 'suggest' }
	];

	const post = $derived(data.post);
	const canonicalUrl = $derived(`https://productsear.ch/resolve/${post.slug}`);

	let active: TabKey = $state('problem');
	let copied: string | null = $state(null);
	let copiedTimer: ReturnType<typeof setTimeout> | undefined;

	// --- anonymous analytics (spec: views, tab clicks, per-tab read time, copies) ---
	let anonId = '';
	let tabEnteredAt = 0;
	let pendingSeconds: Record<string, number> = $state({});

	const track = (type: string, tab: string | null, value: number | null = null) => {
		try {
			fetch('/api/resolve/track', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ events: [{ post_id: post.id, type, tab, value, anon_id: anonId }] }),
				keepalive: true
			});
		} catch {
			/* analytics must never surface */
		}
	};

	const flushReadTime = () => {
		if (!tabEnteredAt) return;
		const secs = Math.min(Math.round((Date.now() - tabEnteredAt) / 1000), 600); // cap 10 min per tick
		if (secs > 0) pendingSeconds[active] = (pendingSeconds[active] ?? 0) + secs;
		tabEnteredAt = Date.now();
	};

	const sendBeaconEvents = () => {
		const events = Object.entries(pendingSeconds)
			.filter(([, s]) => s > 0)
			.map(([tab, s]) => ({ post_id: post.id, type: 'read_time', tab, value: s, anon_id: anonId }));
		if (events.length === 0) return;
		for (const k of Object.keys(pendingSeconds)) delete pendingSeconds[k];
		try {
			navigator.sendBeacon?.('/api/resolve/track', new Blob([JSON.stringify({ events })], { type: 'application/json' }));
		} catch {
			/* best effort */
		}
	};

	function switchTab(key: TabKey) {
		if (key === active) return;
		flushReadTime();
		sendBeaconEvents();
		track('tab_click', key);
		active = key;
	}

	const onVisible = () => {
		if (document.visibilityState === 'hidden') {
			flushReadTime();
			sendBeaconEvents();
		} else {
			tabEnteredAt = Date.now();
		}
	};

	onMount(() => {
		anonId = localStorage.getItem('resolve_anon') ?? crypto.randomUUID();
		localStorage.setItem('resolve_anon', anonId);
		tabEnteredAt = Date.now();
		track('view', null);
		const heartbeat = setInterval(() => {
			flushReadTime();
			if (Object.values(pendingSeconds).some((s) => s >= 30)) sendBeaconEvents();
		}, 15_000);
		document.addEventListener('visibilitychange', onVisible);
		window.addEventListener('pagehide', sendBeaconEvents);
		return () => {
			flushReadTime();
			sendBeaconEvents();
			clearInterval(heartbeat);
			document.removeEventListener('visibilitychange', onVisible);
			window.removeEventListener('pagehide', sendBeaconEvents);
		};
	});

	onDestroy(() => {
		clearTimeout(copiedTimer);
	});

	// --- copy-to-clipboard (tracked — the digest reports which copy buttons get used) ---
	async function copyText(kind: 'spec' | 'your-take') {
		const text = kind === 'spec' ? post.tabs.spec?.body ?? '' : post.tabs['your-take']?.prompt ?? '';
		if (!text) return;
		try {
			await navigator.clipboard.writeText(text);
			track('copy', kind);
			copied = kind;
			clearTimeout(copiedTimer);
			copiedTimer = setTimeout(() => (copied = null), 2000);
		} catch {
			/* clipboard unavailable */
		}
	}

	// --- suggest form (tab 5) ---
	let kind = $state<'solution' | 'future_problem'>('solution');
	let body = $state('');
	let honeypot = $state('');
	let suggestState = $state<'idle' | 'sending' | 'done' | 'error'>('idle');
	let suggestMessage = $state('');

	async function submitSuggestion(e: SubmitEvent) {
		e.preventDefault();
		if (suggestState === 'sending') return;
		suggestState = 'sending';
		try {
			const res = await fetch('/api/resolve/suggest', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ kind, body, honeypot, post_slug: post.slug })
			});
			if (res.ok) {
				suggestState = 'done';
				body = '';
			} else {
				const j = await res.json().catch(() => ({}));
				suggestMessage = j.error ?? 'Something went wrong — try again.';
				suggestState = 'error';
			}
		} catch {
			suggestMessage = 'Network error — try again.';
			suggestState = 'error';
		}
	}

	const fmtDate = (iso: string | null) =>
		iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
</script>

<svelte:head><title>{post.title} · resolve — productsear.ch</title>
	<meta name="description" content={post.tabs.problem?.synopsis ?? post.title} />
	<link rel="canonical" href={canonicalUrl} />
	<meta property="og:title" content="{post.title} — resolve" />
	<meta property="og:description" content={post.tabs.problem?.synopsis ?? ''} />
</svelte:head>

{#if data.llm}
	<LlmDoc md={data.llm} />
{:else}
	<div class="inset-x-0 mx-auto w-full max-w-[860px] px-5 pb-24 pt-10 sm:px-8">
		<a href="/resolve" class="font-mono text-[11px] text-ink-faint transition-colors hover:text-accent">← resolve</a>

		<header class="mt-5 max-w-[720px]">
			<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
				<span class="rounded-full border border-ink/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft">
					{ARCHETYPE_BY_SLUG.get(post.archetype)?.name ?? post.archetype}
				</span>
				{#if post.readerSourced}
					<span class="rounded-full border border-accent/40 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-accent">reader-sourced</span>
				{/if}
				<span class="font-mono text-[11px] text-ink-faint">{fmtDate(post.publishedAt)}</span>
			</div>
			<h1 class="mt-4 text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[38px]">{post.title}</h1>
		</header>

		<!-- tabs -->
		<nav
			class="sticky top-[57px] z-10 -mx-5 mt-8 flex gap-1 overflow-x-auto border-b border-ink/10 bg-canvas/90 px-5 py-2 backdrop-blur sm:-mx-8 sm:px-8"
			aria-label="article tabs"
		>
			{#each TABS as t (t.key)}
				<button
					type="button"
					class="whitespace-nowrap rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors duration-150 {active === t.key
						? 'bg-ink text-canvas'
						: 'text-ink-soft hover:bg-ink/5 hover:text-ink'}"
					onclick={() => switchTab(t.key)}
					aria-pressed={active === t.key}
				>
					{t.label}
				</button>
			{/each}
		</nav>

		<!-- problem -->
		{#if active === 'problem'}
			<section class="mt-10 max-w-[68ch]">
				<h2 class="font-mono text-[13px] uppercase tracking-[0.1em] text-ink-faint">the problem</h2>
				<div class="mt-5 space-y-4 text-[16px] leading-relaxed text-ink">
					{#each (post.tabs.problem?.intro ?? '').split(/\n{2,}/) as para}
						{#if para.trim()}<p>{para.trim()}</p>{/if}
					{/each}
				</div>
				{#if post.tabs.problem?.synopsis}
					<blockquote class="mt-8 border-l-2 border-accent pl-5 text-[15px] leading-relaxed text-ink-soft">
						<p class="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">synopsis</p>
						<p class="mt-2">{post.tabs.problem.synopsis}</p>
					</blockquote>
				{/if}
				{#if post.frame}
					<div class="mt-8 rounded-[10px] border border-ink/10 bg-surface px-5 py-4 text-[13px]">
						<p class="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">what a solution must do</p>
						<p class="mt-2 leading-relaxed text-ink"><span class="font-mono text-[10px] uppercase text-ink-faint">goal · </span>{post.frame.goal}</p>
						{#if post.frame.acceptance_criteria?.length}
							<p class="mt-2 text-ink-soft"><span class="font-mono text-[10px] uppercase text-ink-faint">acceptance criteria · </span>{post.frame.acceptance_criteria.join(' · ')}</p>
						{/if}
						{#if post.frame.requirements?.length}
							<p class="mt-1.5 text-ink-soft"><span class="font-mono text-[10px] uppercase text-ink-faint">requirements · </span>{post.frame.requirements.join(' · ')}</p>
						{/if}
					</div>
				{/if}
			</section>
		{:else if active === 'solutions'}
			<section class="mt-10 max-w-[68ch]">
				<h2 class="font-mono text-[13px] uppercase tracking-[0.1em] text-ink-faint">solution paths</h2>
				{#if post.tabs.solutions?.intro}
					<div class="mt-5 space-y-4 text-[16px] leading-relaxed text-ink">
						{#each post.tabs.solutions.intro.split(/\n{2,}/) as para}
							{#if para.trim()}<p>{para.trim()}</p>{/if}
						{/each}
					</div>
				{/if}
				<ol class="mt-8 space-y-4">
					{#each post.tabs.solutions?.items ?? [] as item, i (item.listing_id)}
						<li class="rounded-[10px] border border-ink/10 bg-surface px-5 py-5 sm:px-6">
							<div class="flex items-baseline gap-3">
								<span class="font-mono text-[12px] text-accent">{String(i + 1).padStart(2, '0')}</span>
								<a
									href={item.url}
									target="_blank"
									rel="noopener"
									class="min-w-0 flex-1 text-[16px] font-semibold leading-snug text-ink transition-colors hover:text-accent"
								>
									{item.title}
								</a>
								{#if item.domain}<span class="hidden font-mono text-[11px] text-ink-faint sm:block">{item.domain}</span>{/if}
							</div>
							{#if item.note}
								<p class="mt-2 max-w-[65ch] text-[14px] leading-relaxed text-ink-soft">{item.note}</p>
							{/if}
						</li>
					{/each}
				</ol>
			</section>
		{:else if active === 'spec'}
			<section class="mt-10 max-w-[68ch]">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<h2 class="font-mono text-[13px] uppercase tracking-[0.1em] text-ink-faint">the spec — feed it to any llm</h2>
					<button
						type="button"
						class="rounded-full bg-ink px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-canvas transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
						onclick={() => copyText('spec')}
					>
						{copied === 'spec' ? 'copied ✓' : 'copy spec'}
					</button>
				</div>
				<div class="mt-5 rounded-[10px] border border-ink/10 bg-surface px-5 py-5 sm:px-7 sm:py-6">
					<pre class="max-h-[60vh] overflow-auto whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-ink">{post.tabs.spec?.body ?? 'Coming soon.'}</pre>
				</div>
				<p class="mt-4 max-w-[62ch] text-[13px] leading-relaxed text-ink-faint">
					Paste this into any LLM and it has the problem, the constraints, and the patterns to start
					from — adapt the bracketed parts to your situation.
				</p>
			</section>
		{:else if active === 'your-take'}
			<section class="mt-10 max-w-[68ch]">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<h2 class="font-mono text-[13px] uppercase tracking-[0.1em] text-ink-faint">your take — grill your own situation</h2>
					<button
						type="button"
						class="rounded-full bg-ink px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-canvas transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
						onclick={() => copyText('your-take')}
					>
						{copied === 'your-take' ? 'copied ✓' : 'copy prompt'}
					</button>
				</div>
				<p class="mt-5 max-w-[62ch] text-[15px] leading-relaxed text-ink-soft">
					Copy this prompt into your own LLM. It interviews you — one question at a time — about
					your context, constraints and expertise, then produces a spec for this problem with your
					situation wired in.
				</p>
				<div class="mt-5 rounded-[10px] border border-ink/10 bg-surface px-5 py-5 sm:px-7 sm:py-6">
					<pre class="max-h-[60vh] overflow-auto whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-ink">{post.tabs['your-take']?.prompt ?? 'Coming soon.'}</pre>
				</div>
			</section>
		{:else if active === 'suggest'}
			<section class="mt-10 max-w-[68ch]">
				<h2 class="font-mono text-[13px] uppercase tracking-[0.1em] text-ink-faint">suggest</h2>
				<p class="mt-5 max-w-[62ch] text-[15px] leading-relaxed text-ink-soft">
					Know a better way to solve this problem? Or a problem you'd like a future article on?
					Say the word — suggestions feed the weekly ballot, and reader-sourced topics are
					credited in the article.
				</p>
				{#if suggestState === 'done'}
					<div class="mt-6 rounded-[10px] border border-accent/40 bg-surface px-5 py-6 text-center">
						<p class="text-[16px] font-semibold text-ink">Got it — thank you.</p>
						<p class="mt-1 text-[14px] text-ink-soft">Your suggestion joins this week's candidate pool. If it becomes an article, you'll see it credited.</p>
					</div>
				{:else}
					<form class="mt-6 space-y-4" onsubmit={submitSuggestion}>
						<!-- honeypot: invisible to humans, bots fill it -->
						<input type="text" name="company" bind:value={honeypot} class="hidden" tabindex="-1" autocomplete="off" aria-hidden="true" />
						<fieldset class="flex gap-2">
							<legend class="sr-only">suggestion kind</legend>
							<button
								type="button"
								class="rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors {kind === 'solution'
									? 'border-accent bg-accent/10 text-accent'
									: 'border-ink/15 text-ink-soft hover:border-ink/30'}"
								onclick={() => (kind = 'solution')}
							>
								a solution idea
							</button>
							<button
								type="button"
								class="rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors {kind === 'future_problem'
									? 'border-accent bg-accent/10 text-accent'
									: 'border-ink/15 text-ink-soft hover:border-ink/30'}"
								onclick={() => (kind = 'future_problem')}
							>
								a future problem
							</button>
						</fieldset>
						<textarea
							bind:value={body}
							required
							maxlength={1000}
							rows={4}
							placeholder={kind === 'solution'
								? 'Your solution idea for this problem — a tool, an approach, a link…'
								: 'The problem you\'d like a future article on — the more specific, the better…'}
							class="w-full resize-y rounded-[10px] border border-ink/15 bg-surface px-4 py-3 text-[15px] leading-relaxed text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent"
						></textarea>
						{#if suggestState === 'error'}
							<p class="text-[13px] text-red-500">{suggestMessage}</p>
						{/if}
						<div class="flex items-center gap-4">
							<button
								type="submit"
								disabled={suggestState === 'sending'}
								class="rounded-full bg-ink px-5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-canvas transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] disabled:opacity-50"
							>
								{suggestState === 'sending' ? 'sending…' : 'send suggestion'}
							</button>
							<p class="font-mono text-[10px] text-ink-faint">anonymous · reviewed before it reaches the ballot</p>
						</div>
					</form>
				{/if}
			</section>
		{/if}

		<footer class="mt-16 border-t border-ink/10 pt-6">
			<p class="font-mono text-[11px] text-ink-faint">
				<a href="/resolve" class="transition-colors hover:text-accent">← all resolve posts</a>
				· <a href="{canonicalUrl}?view=llm" class="transition-colors hover:text-accent">llm view</a>
			</p>
		</footer>
	</div>
{/if}
