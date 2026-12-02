<script lang="ts">
	import { enhance } from '$app/forms';
	import { ArrowUpCircle, CheckCircle2, Clock, Database, ListChecks, Pencil, Search, Send, Sparkles, Trash2, XCircle } from 'lucide-svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	// ActionData is a union across actions — flatten to the properties we read
	const fx = $derived(
		(form ?? {}) as {
			error?: string;
			ballotSent?: string;
			digestSent?: string;
			drafting?: string;
			searched?: string;
			results?: Array<{ listing_id: number; title: string }>;
		}
	);

	const inputClass =
		'w-full rounded-md border border-ink/15 bg-canvas px-3 py-2 text-sm outline-none transition-colors focus:border-accent';
	const btnClass =
		'inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 font-mono text-xs font-semibold text-canvas transition-colors hover:bg-accent-hover';
	const btnGhost =
		'inline-flex items-center gap-1.5 rounded-md border border-ink/15 px-3 py-1.5 font-mono text-[11px] text-ink-soft transition-colors hover:bg-ink/5';
	const areaClass =
		'w-full resize-y rounded-md border border-ink/15 bg-canvas px-3 py-2 text-sm leading-relaxed outline-none transition-colors focus:border-accent';

	let openDraft = $state<string | null>(null);
	let searchResults = $state<Record<string, Array<{ listing_id: number; title: string }>>>({});

	$effect(() => {
		if (fx.results) searchResults[fx.searched ?? ''] = fx.results;
	});

	function fmtDate(iso: string | null): string {
		return iso ? iso.slice(0, 16).replace('T', ' ') : '—';
	}
</script>

<header class="mb-8">
	<div class="flex items-center gap-3">
		<span class="text-accent"><Sparkles size={22} /></span>
		<div>
			<h1 class="font-mono text-base font-semibold tracking-tight">resolve</h1>
			<p class="font-mono text-[11px] text-ink-faint">
				weekly problems — {data.shortlists.length} in review · {data.drafts.length} in the making · {data.scheduled.length} scheduled · {data.metrics.length} published ·
				{data.pending.length} pending suggestions
			</p>
		</div>
		<div class="ml-auto flex gap-2">
			<form method="POST" action="?/sendballot" use:enhance>
				<button type="submit" class={btnClass} title="Generate + email this week's 5 synopses"><Send size={13} /> send ballot</button>
			</form>
			<form method="POST" action="?/senddigest" use:enhance>
				<button type="submit" class={btnGhost} title="Send the Friday cockpit email now"><ListChecks size={13} /> send digest</button>
			</form>
		</div>
	</div>
	{#if fx.error}<p class="mt-3 font-mono text-[11px] text-red-500">{fx.error}</p>{/if}
	{#if fx.ballotSent}<p class="mt-3 font-mono text-[11px] text-accent">ballot {fx.ballotSent} sent — check your inbox for the 5 synopses</p>{/if}
	{#if fx.digestSent}<p class="mt-3 font-mono text-[11px] text-accent">digest cockpit sent</p>{/if}
</header>

<!-- candidates — the review stage: choose/edit/swap before drafting -->
<section class="mb-12">
	<h2 class="mb-4 font-mono text-[12px] uppercase tracking-[0.12em] text-ink-faint">candidates — choose, edit, swap before drafting</h2>
	{#if data.shortlists.length === 0}
		<p class="font-mono text-[11px] text-ink-faint">nothing in review. send a ballot and pick a synopsis to start the funnel.</p>
	{/if}
	{#each data.shortlists as sl (sl.id)}
		<div class="mb-4 rounded-md border border-ink/15 bg-surface">
			<div class="flex flex-wrap items-center gap-3 px-4 py-3">
				<span class="rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider {sl.status === 'shortlist' ? 'border-accent/40 text-accent' : 'border-ink/15 text-ink-faint'}">
					{sl.status === 'shortlisting' ? 'selection running…' : 'shortlist ready'}
				</span>
				{#if sl.candidates?.valid === false}
					<span class="rounded-full border border-red-400/60 bg-red-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-red-500">invalid — needs 4+ items fit &gt; 6/10</span>
				{/if}
				<span class="truncate text-sm font-medium">{sl.title}</span>
				<span class="ml-auto shrink-0 font-mono text-[10px] text-ink-faint">{sl.archetype}{sl.readerSourced ? ' · reader-sourced' : ''}</span>
			</div>

			{#if sl.status === 'shortlist' && sl.candidates}
				<div class="border-t border-ink/10 px-4 py-4">
					<!-- case frame -->
					<div class="mb-4 rounded border border-ink/10 bg-canvas px-3 py-2.5 text-[12px]">
						<p class="font-mono text-[10px] uppercase tracking-wider text-ink-faint">case frame — every candidate was judged against this</p>
						<p class="mt-1 text-ink"><span class="font-mono text-[10px] uppercase text-ink-faint">goal · </span>{sl.candidates.frame.goal}</p>
						{#if sl.candidates.frame.acceptance_criteria?.length}
							<p class="mt-1 text-ink-soft"><span class="font-mono text-[10px] uppercase text-ink-faint">criteria · </span>{sl.candidates.frame.acceptance_criteria.join(' · ')}</p>
						{/if}
						{#if sl.candidates.frame.requirements?.length}
							<p class="mt-1 text-ink-soft"><span class="font-mono text-[10px] uppercase text-ink-faint">requirements · </span>{sl.candidates.frame.requirements.join(' · ')}</p>
						{/if}
						{#if sl.candidates.summary}<p class="mt-1.5 text-[11px] text-ink-faint">analyst: {sl.candidates.summary}</p>{/if}
					</div>

					<!-- llm picks -->
					<p class="mb-2 font-mono text-[10px] uppercase tracking-wider text-ink-faint">the analyst's picks ({sl.candidates.picked.length})</p>
					<div class="space-y-2">
						{#each sl.candidates.picked as pick (pick.listing_id)}
							<div class="rounded border border-accent/30 bg-accent/5 px-3 py-2.5">
								<div class="flex flex-wrap items-center gap-2">
									<span class="rounded-full bg-accent px-2 py-0.5 font-mono text-[9px] font-semibold uppercase text-canvas">fit {pick.fit}/10</span>
									<a href={pick.url} target="_blank" rel="noopener" class="min-w-0 flex-1 truncate text-[13px] font-medium hover:text-accent">{pick.title}</a>
									<form method="POST" action="?/demote" use:enhance>
										<input type="hidden" name="id" value={sl.id} />
										<input type="hidden" name="listing_id" value={pick.listing_id} />
										<button type="submit" class={btnGhost} title="demote to alternates"><XCircle size={13} /></button>
									</form>
								</div>
								<p class="mt-1 text-[12px] text-ink-soft">{pick.reason}</p>
								<form method="POST" action="?/editnote" use:enhance class="mt-1.5 flex gap-2">
									<input type="hidden" name="id" value={sl.id} />
									<input type="hidden" name="listing_id" value={pick.listing_id} />
									<input class={inputClass + ' flex-1 text-[12px]'} type="text" name="note" value={pick.note} placeholder="solution-path note (shown in the article)" />
									<button type="submit" class={btnGhost} title="save note"><Pencil size={12} /></button>
								</form>
							</div>
						{/each}
					</div>

					<!-- alternates -->
					<p class="mb-2 mt-4 font-mono text-[10px] uppercase tracking-wider text-ink-faint">alternates — ranked, swap in anything better ({sl.candidates.alternates.length})</p>
					<div class="space-y-1.5">
						{#each sl.candidates.alternates as alt (alt.listing_id)}
							<div class="rounded border border-ink/10 px-3 py-2">
								<div class="flex flex-wrap items-center gap-2">
									<span class="rounded-full border border-ink/15 px-2 py-0.5 font-mono text-[9px] uppercase text-ink-soft">fit {alt.fit}/10</span>
									<a href={alt.url} target="_blank" rel="noopener" class="min-w-0 flex-1 truncate text-[13px] hover:text-accent">{alt.title}</a>
									<form method="POST" action="?/promote" use:enhance>
										<input type="hidden" name="id" value={sl.id} />
										<input type="hidden" name="listing_id" value={alt.listing_id} />
										<button type="submit" class={btnGhost} title="promote to picks"><ArrowUpCircle size={13} /></button>
									</form>
								</div>
								<p class="mt-1 text-[12px] text-ink-faint">{alt.reason}</p>
								<form method="POST" action="?/editnote" use:enhance class="mt-1 flex gap-2">
									<input type="hidden" name="id" value={sl.id} />
									<input type="hidden" name="listing_id" value={alt.listing_id} />
									<input class={inputClass + ' flex-1 text-[12px]'} type="text" name="note" value={alt.note} placeholder="note if promoted" />
									<button type="submit" class={btnGhost} title="save note"><Pencil size={12} /></button>
								</form>
							</div>
						{/each}
					</div>

					<!-- write the article -->
					{#if sl.candidates?.valid === false}
						<form method="POST" action="?/rerunselection" use:enhance class="mt-5">
							<input type="hidden" name="id" value={sl.id} />
							<button type="submit" class={btnClass}><Search size={13} /> re-run selection</button>
						</form>
					{/if}
					<form method="POST" action="?/startdraft" use:enhance class="mt-5">
						<input type="hidden" name="id" value={sl.id} />
						<button type="submit" class={btnClass}><CheckCircle2 size={13} /> write the article from these picks</button>
					</form>
					{#if fx.drafting === sl.id}
						<p class="mt-2 font-mono text-[11px] text-accent">drafting started — you'll get the draft-ready email.</p>
					{/if}
				</div>
			{:else}
				<div class="border-t border-ink/10 px-4 py-3 font-mono text-[11px] text-ink-faint">
					the selection funnel is running (corpus searches → case frame → candidate analysis). this section fills in when the shortlist is ready.
				</div>
			{/if}
		</div>
	{/each}
</section>

<!-- drafts — the article-in-the-making management surface -->
<section class="mb-12">
	<h2 class="mb-4 font-mono text-[12px] uppercase tracking-[0.12em] text-ink-faint">articles in the making</h2>
	{#if data.drafts.length === 0}
		<p class="rounded-md border border-dashed border-ink/15 px-4 py-6 text-center font-mono text-[11px] text-ink-faint">
			no drafts — review a shortlist above and write the article to start one.
		</p>
	{/if}
	{#each data.drafts as draft (draft.id)}
		{@const isOpen = openDraft === draft.id}
		<div class="mb-4 rounded-md border border-ink/15 bg-surface">
			<div class="flex flex-wrap items-center gap-3 px-4 py-3">
				<button
					type="button"
					class="flex min-w-0 flex-1 items-center gap-3 text-left"
					onclick={() => (openDraft = isOpen ? null : draft.id)}
				>
					<span class="rounded-full border border-accent/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">{draft.status}</span>
					<span class="truncate text-sm font-medium">{draft.title}</span>
					<span class="ml-auto shrink-0 font-mono text-[10px] text-ink-faint">{draft.archetype} · {fmtDate(draft.createdAt)}{draft.readerSourced ? ' · reader-sourced' : ''}</span>
				</button>
			</div>

			{#if isOpen}
				<div class="border-t border-ink/10 px-4 py-4">
					<!-- reasoning trail -->
					<details class="mb-4">
						<summary class="cursor-pointer font-mono text-[11px] uppercase tracking-wider text-ink-faint">reasoning trail ({draft.reasoningTrail.length} steps)</summary>
						<ol class="mt-2 space-y-2 pl-4">
							{#each draft.reasoningTrail as step (step.step)}
								<li class="border-l-2 border-ink/10 pl-3 text-[12px]">
									<p class="font-mono text-[11px] text-ink-soft">{step.step}</p>
									{#if step.goal}<p class="text-[11px] text-ink-soft">goal: {step.goal}</p>{/if}
									{#if step.criteria?.length}<p class="text-[11px] text-ink-faint">criteria: {step.criteria.join(' · ')}</p>{/if}
									{#if step.query}<p class="text-[11px] text-ink-faint">query: “{step.query}”</p>{/if}
									{#if step.candidates?.length}
										<p class="text-[11px] text-ink-faint">candidates: {step.candidates.map((c) => c.title).join(' · ')}</p>
									{/if}
									{#if step.verdicts?.length}
										<details class="mt-1">
											<summary class="cursor-pointer text-[11px] text-ink-soft">verdicts ({step.verdicts.length})</summary>
											<ul class="mt-1 space-y-0.5">
												{#each step.verdicts as v (v.listing_id + v.verdict)}
													<li class="text-[11px]">
														<span class="font-mono {v.verdict === 'picked' ? 'text-accent' : 'text-ink-faint'}">{v.verdict} · fit {v.fit}/10</span>
														— {v.title}: {v.reason}
													</li>
												{/each}
											</ul>
										</details>
									{/if}
									{#if step.rationale}<p class="text-[11px] text-ink-soft">{step.rationale}</p>{/if}
								</li>
							{/each}
						</ol>
					</details>

					<!-- tab editor -->
					<form method="POST" action="?/savetabs" use:enhance class="space-y-3">
						<input type="hidden" name="id" value={draft.id} />
						<div class="grid gap-3 sm:grid-cols-2">
							<label class="block">
								<span class="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-faint">title</span>
								<input class={inputClass} type="text" name="title" value={draft.title} />
							</label>
							<label class="block">
								<span class="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-faint">archetype</span>
								<input class={inputClass} type="text" name="archetype" value={draft.archetype} />
							</label>
						</div>
						<label class="block">
							<span class="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-faint">tab 1 · problem intro</span>
							<textarea class={areaClass} name="problem_intro" rows="4">{draft.tabs.problem?.intro ?? ''}</textarea>
						</label>
						<label class="block">
							<span class="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-faint">tab 1 · synopsis</span>
							<textarea class={areaClass} name="problem_synopsis" rows="2">{draft.tabs.problem?.synopsis ?? ''}</textarea>
						</label>
						<label class="block">
							<span class="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-faint">tab 2 · solutions intro</span>
							<textarea class={areaClass} name="solutions_intro" rows="3">{draft.tabs.solutions?.intro ?? ''}</textarea>
						</label>
						<label class="block">
							<span class="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-faint">tab 3 · the spec (copy-feedable)</span>
							<textarea class={areaClass + ' font-mono'} name="spec_body" rows="8">{draft.tabs.spec?.body ?? ''}</textarea>
						</label>
						<label class="block">
							<span class="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-faint">tab 4 · your take prompt</span>
							<textarea class={areaClass + ' font-mono'} name="your_take_prompt" rows="8">{draft.tabs['your-take']?.prompt ?? ''}</textarea>
						</label>
						<button type="submit" class={btnClass}>save tabs</button>
					</form>

					<!-- picks -->
					<div class="mt-5">
						<p class="mb-2 font-mono text-[10px] uppercase tracking-wider text-ink-faint">tab 2 · corpus picks ({draft.tabs.solutions?.items?.length ?? 0})</p>
						<ul class="space-y-1.5">
							{#each draft.tabs.solutions?.items ?? [] as item (item.listing_id)}
								<li class="flex items-center gap-2 rounded border border-ink/10 px-3 py-1.5 text-[12px]">
									<a href={item.url} target="_blank" rel="noopener" class="min-w-0 flex-1 truncate hover:text-accent">{item.title}</a>
									<form method="POST" action="?/removepick" use:enhance>
										<input type="hidden" name="id" value={draft.id} />
										<input type="hidden" name="listing_id" value={item.listing_id} />
										<button type="submit" class="text-ink-faint transition-colors hover:text-red-500" title="remove pick"><XCircle size={14} /></button>
									</form>
								</li>
							{/each}
						</ul>
						<form
							method="POST"
							action="?/suggestsearch"
							use:enhance
							class="mt-2 flex gap-2"
							onsubmit={() => (openDraft = draft.id)}
						>
							<input type="hidden" name="id" value={draft.id} />
							<input class={inputClass + ' max-w-[280px]'} type="text" name="query" placeholder="search the corpus for a pick…" />
							<button type="submit" class={btnGhost}><Search size={13} /> search</button>
						</form>
						{#each Object.entries(searchResults) as [q, results]}
							{#if results.length > 0 && q}
								<div class="mt-2 space-y-1 rounded border border-ink/10 p-2">
									<p class="font-mono text-[10px] text-ink-faint">results for “{q}”</p>
									{#each results as r (r.listing_id)}
										<form method="POST" action="?/addpick" use:enhance class="flex items-center gap-2 text-[12px]">
											<input type="hidden" name="id" value={draft.id} />
											<input type="hidden" name="listing_id" value={r.listing_id} />
											<input type="hidden" name="query" value="__direct__" />
											<span class="min-w-0 flex-1 truncate">{r.title}</span>
											<button type="submit" class="shrink-0 font-mono text-[10px] text-accent hover:underline">add</button>
										</form>
									{/each}
								</div>
							{/if}
						{/each}
					</div>

					<!-- decisions -->
					<div class="mt-5 flex flex-wrap gap-2">
						<form method="POST" action="?/approve" use:enhance>
							<input type="hidden" name="id" value={draft.id} />
							<button type="submit" class={btnClass}><CheckCircle2 size={13} /> approve — publish Monday</button>
						</form>
						<form method="POST" action="?/reject" use:enhance>
							<input type="hidden" name="id" value={draft.id} />
							<button type="submit" class={btnGhost}><XCircle size={13} /> reject</button>
						</form>
						<form method="POST" action="?/delete" use:enhance>
							<input type="hidden" name="id" value={draft.id} />
							<button type="submit" class={btnGhost}><Trash2 size={13} /> delete</button>
						</form>
					</div>
				</div>
			{/if}
		</div>
	{/each}
</section>

<!-- scheduled -->
<section class="mb-12">
	<h2 class="mb-4 flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em] text-ink-faint">
		<Clock size={14} /> scheduled (publish slot: Monday 06:00 Amsterdam)
	</h2>
	{#if data.scheduled.length === 0}
		<p class="font-mono text-[11px] text-ink-faint">nothing scheduled.</p>
	{/if}
	{#each data.scheduled as post (post.id)}
		<div class="mb-2 flex items-center gap-3 rounded-md border border-ink/15 bg-surface px-4 py-2.5 text-sm">
			<span class="truncate font-medium">{post.title}</span>
			<span class="ml-auto shrink-0 font-mono text-[10px] text-ink-faint">approved {fmtDate(post.approvedAt)} → goes live {fmtDate(post.publishAt)}</span>
			<form method="POST" action="?/delete" use:enhance>
				<input type="hidden" name="id" value={post.id} />
				<button type="submit" class="text-ink-faint transition-colors hover:text-red-500" title="delete"><Trash2 size={14} /></button>
			</form>
		</div>
	{/each}
</section>

<!-- published metrics -->
<section class="mb-12">
	<h2 class="mb-4 flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em] text-ink-faint">
		<Database size={14} /> published — anonymous metrics
	</h2>
	{#if data.metrics.length === 0}
		<p class="font-mono text-[11px] text-ink-faint">nothing published yet.</p>
	{:else}
		<div class="overflow-x-auto rounded-md border border-ink/15">
			<table class="w-full text-left text-[12px]">
				<thead class="bg-ink/5 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
					<tr>
						<th class="px-3 py-2">article</th>
						<th class="px-3 py-2">views</th>
						<th class="px-3 py-2">tab clicks</th>
						<th class="px-3 py-2">read min</th>
						<th class="px-3 py-2">copies</th>
					</tr>
				</thead>
				<tbody>
					{#each data.metrics as row (row.post.id)}
						<tr class="border-t border-ink/10">
							<td class="max-w-[280px] truncate px-3 py-2">{row.post.title}</td>
							<td class="px-3 py-2">{row.metrics.views}</td>
							<td class="px-3 py-2">{row.metrics.tabClicks}</td>
							<td class="px-3 py-2">{row.metrics.readMinutes}</td>
							<td class="px-3 py-2">{row.metrics.copies}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>

<!-- suggestions -->
<section class="mb-12">
	<h2 class="mb-4 font-mono text-[12px] uppercase tracking-[0.12em] text-ink-faint">
		suggestions — {data.pending.length} pending · {data.approvedSuggestions.length} in the pool · {data.rejectedCount} rejected
	</h2>
	{#if data.pending.length === 0}
		<p class="font-mono text-[11px] text-ink-faint">no pending suggestions.</p>
	{/if}
	{#each data.pending as s (s.id)}
		<div class="mb-2 rounded-md border border-ink/15 bg-surface px-4 py-2.5">
			<div class="flex items-start gap-3">
				<div class="min-w-0 flex-1">
					<span class="rounded-full border border-ink/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-ink-soft">
						{s.kind === 'solution' ? 'solution idea' : 'future problem'}{s.archetype ? ` · ${s.archetype}` : ''}
					</span>
					<p class="mt-1 text-[13px] leading-relaxed">{s.body}</p>
				</div>
				<div class="flex shrink-0 gap-1.5">
					<form method="POST" action="?/approveSuggestion" use:enhance>
						<input type="hidden" name="id" value={s.id} />
						<button type="submit" class={btnGhost} title="approve → ballot candidate"><CheckCircle2 size={14} /></button>
					</form>
					<form method="POST" action="?/rejectSuggestion" use:enhance>
						<input type="hidden" name="id" value={s.id} />
						<button type="submit" class={btnGhost} title="reject"><XCircle size={14} /></button>
					</form>
				</div>
			</div>
		</div>
	{/each}
</section>
