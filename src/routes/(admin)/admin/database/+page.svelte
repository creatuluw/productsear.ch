<script lang="ts">
	import { goto } from '$app/navigation';
	import { Database, ChevronLeft, ChevronRight } from 'lucide-svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const inputClass =
		'rounded-md border border-ink/15 bg-canvas px-3 py-2 text-sm outline-none transition-colors focus:border-accent';

	function pick(e: Event) {
		const table = (e.currentTarget as HTMLSelectElement).value;
		if (table) goto(`/admin/database?table=${encodeURIComponent(table)}`);
	}

	function goToPage(p: number) {
		const url = new URL(page_url());
		url.searchParams.set('page', String(p));
		goto(url.pathname + url.search);
	}

	function page_url() {
		return typeof window !== 'undefined'
			? `${window.location.pathname}${window.location.search}`
			: `/admin/database?table=${encodeURIComponent(data.table)}`;
	}

	function cellValue(v: unknown): string {
		if (v === null || v === undefined) return '—';
		if (typeof v === 'object') return JSON.stringify(v);
		return String(v);
	}

	function isLong(v: unknown): boolean {
		const s = cellValue(v);
		return s.length > 60;
	}
</script>

<header class="mb-6">
	<div class="flex items-center gap-3">
		<span class="text-accent"><Database size={22} /></span>
		<div>
			<h1 class="font-mono text-base font-semibold tracking-tight">database</h1>
			<p class="font-mono text-[11px] text-ink-faint">
				te9_dev · {data.tables.length} tables
				{#if data.table}· {data.total} rows in "{data.table}"{/if}
			</p>
		</div>
	</div>
</header>

<!-- table picker -->
<div class="mb-6 flex items-center gap-3">
	<label class="font-mono text-[11px] uppercase tracking-wider text-ink-faint" for="table-select">table</label>
	<select id="table-select" class={inputClass + ' max-w-[320px]'} value={data.table} onchange={pick}>
		<option value="" disabled>select a table…</option>
		{#each data.tables as t (t)}
			<option value={t}>{t}</option>
		{/each}
	</select>
	{#if data.table}
		<span class="font-mono text-[11px] text-ink-faint">{data.total} rows</span>
	{/if}
</div>

{#if data.table && data.columns.length > 0}
	<!-- data table -->
	<div class="overflow-x-auto rounded-lg border border-ink/15 bg-surface shadow-sm">
		<table class="w-full text-left text-[13px]">
			<thead>
				<tr class="border-b border-ink/15 bg-ink/[0.03]">
					{#each data.columns as col (col.name)}
						<th class="whitespace-nowrap px-4 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-soft">
							{col.name}
							<span class="ml-1 font-normal normal-case text-ink-faint/70">{col.type}</span>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each data.rows as row, ri (ri)}
					<tr class="border-b border-ink/[0.06] transition-colors hover:bg-ink/[0.02]">
						{#each data.columns as col (col.name)}
							{@const v = row[col.name]}
							<td class="max-w-[280px] truncate px-4 py-2 align-top text-ink-soft" title={isLong(v) ? cellValue(v) : undefined}>
								{cellValue(v)}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<!-- pagination -->
	{#if data.pageCount > 1}
		<div class="mt-4 flex items-center gap-2">
			<button
				type="button"
				class="inline-flex items-center gap-1 rounded-md border border-ink/15 px-3 py-1.5 font-mono text-[11px] text-ink-soft transition-colors hover:bg-ink/5 disabled:opacity-30"
				disabled={data.page <= 1}
				onclick={() => goToPage(data.page - 1)}
			>
				<ChevronLeft size={13} /> prev
			</button>
			<span class="font-mono text-[11px] text-ink-faint">page {data.page} of {data.pageCount}</span>
			<button
				type="button"
				class="inline-flex items-center gap-1 rounded-md border border-ink/15 px-3 py-1.5 font-mono text-[11px] text-ink-soft transition-colors hover:bg-ink/5 disabled:opacity-30"
				disabled={data.page >= data.pageCount}
				onclick={() => goToPage(data.page + 1)}
			>
				next <ChevronRight size={13} />
			</button>
		</div>
	{/if}
{:else if data.table}
	<p class="font-mono text-[11px] text-ink-faint">no rows.</p>
{/if}
