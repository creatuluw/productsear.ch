<script lang="ts">
	import { enhance } from '$app/forms';
	import { ShieldAlert } from 'lucide-svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const typeLabels: Record<string, string> = {
		trap_decoy: 'decoy hit',
		trap_entry: 'tar pit',
		probe: 'probe',
		probe_sweep: '404 sweep',
		rate_outlier: 'rate outlier'
	};

	function fmtTime(iso: string): string {
		return iso.slice(5, 16).replace('T', ' ');
	}
</script>

<header class="mb-8">
	<div class="flex items-center gap-3">
		<span class="text-accent"><ShieldAlert size={22} /></span>
		<div>
			<h1 class="font-mono text-base font-semibold tracking-tight">agent guard</h1>
			<p class="font-mono text-[11px] text-ink-faint">
				unauthorized agents vs the traps — tarpit hits, probes and rate outliers land in te9_dev.agent_events
			</p>
		</div>
	</div>
</header>

<dl class="mb-6 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-ink/10 bg-ink/10 sm:grid-cols-4">
	<div class="bg-surface px-4 py-3">
		<dt class="font-mono text-[10px] uppercase tracking-wide text-ink-faint">last 24h</dt>
		<dd class="mt-1 font-mono text-lg text-ink">{data.stats.today}</dd>
	</div>
	<div class="bg-surface px-4 py-3">
		<dt class="font-mono text-[10px] uppercase tracking-wide text-ink-faint">last 7 days</dt>
		<dd class="mt-1 font-mono text-lg text-ink">{data.stats.last7d}</dd>
	</div>
	<div class="bg-surface px-4 py-3">
		<dt class="font-mono text-[10px] uppercase tracking-wide text-ink-faint">unreviewed</dt>
		<dd class="mt-1 font-mono text-lg {data.stats.unreviewed > 0 ? 'text-danger' : 'text-ink'}">{data.stats.unreviewed}</dd>
	</div>
	<div class="bg-surface px-4 py-3">
		<dt class="font-mono text-[10px] uppercase tracking-wide text-ink-faint">event types · 7d</dt>
		<dd class="mt-1 font-mono text-xs leading-5 text-ink">
			{#if data.byType.length === 0}—{:else}
				{#each data.byType as t (t.event_type)}{typeLabels[t.event_type] ?? t.event_type} {t.n} · {/each}
			{/if}
		</dd>
	</div>
</dl>

{#if form?.ok}
	<p class="mb-4 rounded-md border border-accent/30 bg-accent/5 px-4 py-2 font-mono text-xs text-accent">
		marked {form.ip} reviewed — next step: block the IP in your firewall if it repeats
	</p>
{/if}

<!-- top offenders + resolution -->
<section class="rounded-lg border border-ink/10 bg-surface">
	<h2 class="border-b border-ink/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-wide text-ink-faint">
		top offenders · 7 days
	</h2>
	{#if data.offenders.length === 0}
		<p class="p-8 text-center font-mono text-xs text-ink-faint">
			quiet out there — no unwanted agent behavior logged yet
		</p>
	{:else}
		<ul class="divide-y divide-ink/5">
			{#each data.offenders as o (o.ip)}
				<li class="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-2.5">
					<span class="font-mono text-xs font-semibold text-ink">{o.ip}</span>
					<span class="font-mono text-[10px] text-ink-faint">{o.n} events · {o.paths} paths · {o.traps} trap hits</span>
					{#if o.agents}
						<span class="min-w-0 max-w-[220px] truncate font-mono text-[10px] text-ink-soft" title={o.agents}>{o.agents}</span>
					{/if}
					<span class="font-mono text-[10px] text-ink-faint">last {fmtTime(o.last_seen)}</span>
					{#if o.unreviewed > 0}
						<form
							method="POST"
							action="?/resolve"
							class="ml-auto"
							use:enhance
						>
							<input type="hidden" name="ip" value={o.ip} />
							<button
								type="submit"
								class="rounded-full border border-ink/15 px-2.5 py-0.5 font-mono text-[10px] transition-colors hover:bg-ink hover:text-canvas"
							>
								mark reviewed ({o.unreviewed})
							</button>
						</form>
					{:else}
						<span class="ml-auto font-mono text-[10px] text-ink-faint">reviewed</span>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</section>

<!-- recent stream -->
<section class="mt-6 rounded-lg border border-ink/10 bg-surface">
	<h2 class="border-b border-ink/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-wide text-ink-faint">
		recent events · last 60
	</h2>
	{#if data.recent.length === 0}
		<p class="p-8 text-center font-mono text-xs text-ink-faint">nothing logged yet</p>
	{:else}
		<ul class="divide-y divide-ink/5">
			{#each data.recent as r (r.id)}
				<li class="flex min-w-0 items-baseline gap-3 px-4 py-2">
					<span class="shrink-0 font-mono text-[10px] text-ink-faint">{fmtTime(r.created_at)}</span>
					<span class="shrink-0 rounded-full border px-1.5 py-0.5 font-mono text-[9px] uppercase {r.event_type.startsWith('trap') ? 'border-danger/30 text-danger' : 'border-ink/15 text-ink-soft'}">
						{typeLabels[r.event_type] ?? r.event_type}
					</span>
					<span class="shrink-0 font-mono text-xs text-ink">{r.ip}</span>
					<span class="min-w-0 flex-1 truncate font-mono text-xs text-ink-soft" title={r.user_agent ?? r.path}>{r.path}</span>
					<span class="shrink-0 font-mono text-[10px] text-ink-faint">{r.method} {r.status ?? '—'}{r.reviewed ? ' · ✓' : ''}</span>
				</li>
			{/each}
		</ul>
	{/if}
</section>
