<script lang="ts">
	import { Database, ChevronLeft, ChevronRight, Search } from 'lucide-svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const inputClass =
		'rounded-md border border-ink/15 bg-canvas px-3 py-2 text-sm outline-none transition-colors focus:border-accent';

	function tableUrl(table: string): string {
		return `/admin/database?table=${encodeURIComponent(table)}`;
	}

	function pageUrl(p: number): string {
		return `/admin/database?table=${encodeURIComponent(data.table)}&page=${p}${data.q ? `&q=${encodeURIComponent(data.q)}` : ''}`;
	}

	function cellValue(v: unknown): string {
		if (v === null || v === undefined) return '—';
		if (typeof v === 'object') return JSON.stringify(v);
		return String(v);
	}

	function isLong(v: unknown): boolean {
		return cellValue(v).length > 60;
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
<div class="mb-6 flex flex-wrap items-center gap-4">
	<label class="font-mono text-[11px] uppercase tracking-wider text-ink-faint" for="table-select">table</label>
	<select
		id="table-select"
		class="max-w-[320px] rounded-md border border-ink/15 bg-canvas px-3 py-2 text-sm outline-none transition-colors focus:border-accent"
		value={data.table}
		onchange={(e) => {
			const v = (e.currentTarget as HTMLSelectElement).value;
			if (v) window.location.href = tableUrl(v);
		}}
	>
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
	<!-- search bar -->
	<form
		method="GET"
		action="/admin/database"
		class="mb-5 flex items-center gap-3"
	>
		<input type="hidden" name="table" value={data.table} />
		<div class="relative flex-1 max-w-[420px]">
			<Search size={15} class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
			<input
				type="text"
				name="q"
				value={data.q}
				placeholder="Search all text columns…"
				class="w-full rounded-md border border-ink/15 bg-canvas pl-9 pr-3 py-2 text-sm outline-none transition-colors focus:border-accent"
			/>
		</div>
		<button type="submit" class="rounded-md bg-accent px-4 py-2 font-mono text-xs font-semibold text-canvas transition-colors hover:bg-accent-hover">
			search
		</button>
		{#if data.q}
			<a href={tableUrl(data.table)} class="font-mono text-[11px] text-ink-faint hover:text-accent transition-colors">clear</a>
		{/if}
	</form>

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
			{#if data.page > 1}
				<a href={pageUrl(data.page - 1)} class="inline-flex items-center gap-1 rounded-md border border-ink/15 px-3 py-1.5 font-mono text-[11px] text-ink-soft transition-colors hover:bg-ink/5">
					<ChevronLeft size={13} /> prev
				</a>
			{:else}
				<span class="inline-flex items-center gap-1 rounded-md border border-ink/15 px-3 py-1.5 font-mono text-[11px] text-ink-faint opacity-40"><ChevronLeft size={13} /> prev</span>
			{/if}
			<span class="font-mono text-[11px] text-ink-faint">page {data.page} of {data.pageCount}</span>
			{#if data.page < data.pageCount}
				<a href={pageUrl(data.page + 1)} class="inline-flex items-center gap-1 rounded-md border border-ink/15 px-3 py-1.5 font-mono text-[11px] text-ink-soft transition-colors hover:bg-ink/5">
					next <ChevronRight size={13} />
				</a>
			{:else}
				<span class="inline-flex items-center gap-1 rounded-md border border-ink/15 px-3 py-1.5 font-mono text-[11px] text-ink-faint opacity-40">next <ChevronRight size={13} /></span>
			{/if}
		</div>
	{/if}
{:else if data.table}
	<p class="font-mono text-[11px] text-ink-faint">no rows.</p>
{/if}
