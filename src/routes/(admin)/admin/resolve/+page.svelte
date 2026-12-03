<script lang="ts">
	import { enhance } from '$app/forms';
	import {
		ArrowUpCircle,
		CheckCircle2,
		ChevronDown,
		Clock,
		Database,
		ListChecks,
		Pencil,
		Play,
		Search,
		Send,
		Sparkles,
		Trash2,
		XCircle
	} from 'lucide-svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const inputClass =
		'w-full rounded-md border border-ink/15 bg-canvas px-3 py-2 text-sm outline-none transition-colors focus:border-accent';
	const btnClass =
		'inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 font-mono text-xs font-semibold text-canvas transition-colors hover:bg-accent-hover';
	const btnGhost =
		'inline-flex items-center gap-1.5 rounded-md border border-ink/15 px-3 py-1.5 font-mono text-[11px] text-ink-soft transition-colors hover:bg-ink/5';
	const areaClass =
		'w-full resize-y rounded-md border border-ink/15 bg-canvas px-3 py-2 text-sm leading-relaxed outline-none transition-colors focus:border-accent';

	// flatten ActionData into the properties we read
	const fx = $derived(
		(form ?? {}) as {
			error?: string;
			ballotSent?: string;
			digestSent?: string;
			drafting?: string;
			approved?: string;
			searched?: string;
			results?: Array<{ listing_id: number; title: string }>;
		}
	);

	let openCard = $state<string | null>(null);
	let activeTab = $state<'review' | 'drafts' | 'scheduled' | 'published' | 'suggestions'>('review');
	let searchResults = $state<Record<string, Array<{ listing_id: number; title: string }>>>({});
	let lastMsg = $state<string | null>(null);
	let lastErr = $state<string | null>(null);

	$effect(() => {
		if (fx.results) searchResults[fx.searched ?? ''] = fx.results;
		if (fx.error) lastErr = fx.error;
		if (fx.ballotSent) lastMsg = `ballot ${fx.ballotSent} sent — check your inbox for the 3 synopses`;
		if (fx.digestSent) lastMsg = 'digest cockpit sent';
		if (fx.drafting) lastMsg = 'drafting started — you will get the draft-ready email';
		if (fx.approved) lastMsg = 'article approved — scheduled for Monday';
	});

	function toggleCard(id: string) {
		openCard = openCard === id ? null : id;
	}
	function switchTab(tab: typeof activeTab) {
		activeTab = tab;
		openCard = null;
	}

	function fmtDate(iso: string | null): string {
		return iso ? iso.slice(0, 16).replace('T', ' ') : '—';
	}

	const tabs = $derived([
		{ key: 'review' as const, label: 'review', count: data.shortlists.length },
		{ key: 'drafts' as const, label: 'drafts', count: data.drafts.length },
		{ key: 'scheduled' as const, label: 'scheduled', count: data.scheduled.length },
		{ key: 'published' as const, label: 'published', count: data.metrics.length },
		{ key: 'suggestions' as const, label: 'suggestions', count: data.pending.length + data.approvedSuggestions.length }
	]);
</script>

<header class="mb-6">
	<div class="flex items-center gap-3">
		<span class="text-accent"><Sparkles size={22} /></span>
		<div>
			<h1 class="font-mono text-base font-semibold tracking-tight">resolve</h1>
			<p class="font-mono text-[11px] text-ink-faint">
				weekly problems — {data.shortlists.length} in review · {data.drafts.length} in the making · {data.scheduled.length} scheduled · {data.metrics.length} published ·
				{data.pending.length} pending suggestions
			</p>
		</div>
		<div class="ml-auto flex items-center gap-3">
			<form method="POST" action="?/resolvepublic" use:enhance>
				<label class="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider cursor-pointer {data.resolvePublic ? 'text-accent' : 'text-ink-faint'}">
					<input type="checkbox" name="resolve_public" checked={data.resolvePublic} class="accent-accent h-3.5 w-3.5" onchange={() => (document.forms[0] as HTMLFormElement).requestSubmit()} />
					public
				</label>
			</form>
			<form method="POST" action="?/sendballot" use:enhance>
				<button type="submit" class={btnClass} title="Generate + email this week's 3 synopses"><Send size={13} /> send ballot</button>
			</form>
			<form method="POST" action="?/senddigest" use:enhance>
				<button type="submit" class={btnGhost} title="Send the Friday cockpit email now"><ListChecks size={13} /> send digest</button>
			</form>
		</div>
	</div>
	{#if lastErr}<p class="mt-3 font-mono text-[11px] text-red-500">{lastErr}</p>{/if}
	{#if lastMsg}<p class="mt-3 font-mono text-[11px] text-accent">{lastMsg}</p>{/if}
</header>

<!-- tab bar -->
<div class="mb-6 flex gap-1 overflow-x-auto border-b border-ink/10 pb-0.5">
	{#each tabs as tab (tab.key)}
		<button
			type="button"
			class="whitespace-nowrap rounded-t-lg px-4 py-2 font-mono text-[12px] transition-colors {activeTab === tab.key
				? 'border-b-2 border-accent bg-ink/5 font-semibold text-ink'
				: 'text-ink-faint hover:bg-ink/5 hover:text-ink-soft'}"
			onclick={() => switchTab(tab.key)}
		>
			{tab.label}
			{#if tab.count > 0}<span class="ml-1 rounded-full bg-ink/10 px-1.5 py-0.5 text-[10px]">{tab.count}</span>{/if}
		</button>
	{/each}
</div>

{#if activeTab === 'review'}
	<!-- ═══════════ REVIEW: shortlists awaiting owner review ═══════════ -->
	<section>
		{#if data.shortlists.length === 0}
			<p class="rounded-md border border-dashed border-ink/15 px-4 py-8 text-center font-mono text-[11px] text-ink-faint">
				nothing in review. send a ballot and pick a synopsis to start the funnel.
			</p>
		{/if}
		{#each data.shortlists as sl (sl.id)}
			{@const isOpen = openCard === sl.id}
			{@const isInvalid = sl.candidates?.valid === false}
			<div class="mb-4 rounded-lg border {isInvalid ? 'border-red-300 bg-red-50/50' : 'border-ink/15 bg-surface'}">
				<!-- card header — always visible -->
				<button
					type="button"
					class="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left"
					onclick={() => toggleCard(sl.id)}
				>
					<span class="rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider {sl.status === 'shortlist' ? 'border-accent/40 text-accent' : 'border-ink/15 text-ink-faint'}">
						{sl.status === 'shortlisting' ? '⏳ selecting…' : isInvalid ? '⚠ invalid' : '✓ shortlist ready'}
					</span>
					<span class="min-w-0 flex-1 truncate text-sm font-medium">{sl.title}</span>
					<span class="shrink-0 font-mono text-[10px] text-ink-faint">
						{sl.candidates?.picked?.length ?? 0} picks · {sl.candidates?.alternates?.length ?? 0} alts
						· {sl.archetype}{sl.readerSourced ? ' · reader' : ''}
					</span>
					<ChevronDown size={16} class="shrink-0 text-ink-faint transition-transform {isOpen ? 'rotate-180' : ''}" />
				</button>

				{#if isOpen}
					<div class="space-y-4 border-t border-ink/10 px-4 py-4">
						<!-- case frame -->
						{#if sl.candidates?.frame}
							<div class="rounded-md border border-ink/10 bg-canvas px-3 py-2.5 text-[12px]">
								<p class="font-mono text-[10px] uppercase tracking-wider text-ink-faint">case frame</p>
								<p class="mt-1 text-ink"><span class="font-semibold">goal:</span> {sl.candidates.frame.goal}</p>
								{#if sl.candidates.frame.acceptance_criteria?.length}
									<p class="mt-1 text-ink-soft"><span class="font-semibold">criteria:</span> {sl.candidates.frame.acceptance_criteria.join(' · ')}</p>
								{/if}
								{#if sl.candidates.frame.requirements?.length}
									<p class="mt-1 text-ink-soft"><span class="font-semibold">requirements:</span> {sl.candidates.frame.requirements.join(' · ')}</p>
								{/if}
								{#if sl.candidates.summary}<p class="mt-1.5 text-[11px] text-ink-faint">analyst: {sl.candidates.summary}</p>{/if}
							</div>
						{/if}

						<!-- picks -->
						<p class="font-mono text-[10px] uppercase tracking-wider text-ink-faint">analyst's picks ({sl.candidates?.picked?.length ?? 0})</p>
						<div class="space-y-2">
							{#each sl.candidates?.picked ?? [] as pick (pick.listing_id)}
								<div class="rounded-md border border-accent/30 bg-accent/5 px-3 py-2.5">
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
						{#if sl.candidates?.alternates?.length}
							<p class="mb-2 mt-4 font-mono text-[10px] uppercase tracking-wider text-ink-faint">alternates — swap in anything better ({sl.candidates.alternates.length})</p>
							<div class="space-y-1.5">
								{#each sl.candidates.alternates as alt (alt.listing_id)}
									<div class="flex items-center gap-2 rounded border border-ink/10 px-3 py-1.5 text-[12px]">
										<a href={alt.url} target="_blank" rel="noopener" class="min-w-0 flex-1 truncate hover:text-accent">{alt.title}</a>
										{#if alt.reason}<span class="hidden font-mono text-[10px] text-ink-faint md:block">{alt.reason.slice(0, 60)}</span>{/if}
										<form method="POST" action="?/promote" use:enhance>
											<input type="hidden" name="id" value={sl.id} />
											<input type="hidden" name="listing_id" value={alt.listing_id} />
											<button type="submit" class={btnGhost} title="promote to picks"><ArrowUpCircle size={13} /></button>
										</form>
									</div>
								{/each}
							</div>
						{/if}

						<!-- decisions -->
						<div class="mt-5 flex flex-wrap gap-2">
							<form method="POST" action="?/startdraft" use:enhance>
								<input type="hidden" name="id" value={sl.id} />
								<button type="submit" class={btnClass}><CheckCircle2 size={13} /> write the article</button>
							</form>
							<form method="POST" action="?/rerunselection" use:enhance>
								<input type="hidden" name="id" value={sl.id} />
								<button type="submit" class={btnGhost}><Play size={13} /> re-run selection</button>
							</form>
							<form method="POST" action="?/reject" use:enhance>
								<input type="hidden" name="id" value={sl.id} />
								<button type="submit" class={btnGhost}><XCircle size={13} /> reject</button>
							</form>
						</div>
					</div>
				{/if}
			</div>
		{/each}
	</section>
{:else if activeTab === 'drafts'}
	<!-- ═══════════ DRAFTS: articles in the making ═══════════ -->
	<section>
		{#if data.drafts.length === 0}
			<p class="rounded-md border border-dashed border-ink/15 px-4 py-8 text-center font-mono text-[11px] text-ink-faint">
				no drafts. review a shortlist and write the article to start one.
			</p>
		{/if}
		{#each data.drafts as draft (draft.id)}
			{@const isOpen = openCard === draft.id}
			<div class="mb-4 rounded-lg border border-ink/15 bg-surface">
				<button
					type="button"
					class="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left"
					onclick={() => toggleCard(draft.id)}
				>
					<span class="rounded-full border border-accent/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">{draft.status}</span>
					<span class="min-w-0 flex-1 truncate text-sm font-medium">{draft.title}</span>
					<span class="ml-auto shrink-0 font-mono text-[10px] text-ink-faint">{draft.archetype} · {fmtDate(draft.createdAt)}{draft.readerSourced ? ' · reader' : ''}</span>
					<ChevronDown size={16} class="shrink-0 text-ink-faint transition-transform {isOpen ? 'rotate-180' : ''}" />
				</button>

				{#if isOpen}
					<div class="space-y-4 border-t border-ink/10 px-4 py-4">
						<!-- reasoning trail -->
						<details class="mb-4">
							<summary class="cursor-pointer font-mono text-[11px] uppercase tracking-wider text-ink-faint">reasoning trail ({draft.reasoningTrail.length} steps)</summary>
							<ol class="mt-2 space-y-2 pl-4">
								{#each draft.reasoningTrail as step (step.step)}
									<li class="border-l-2 border-ink/10 pl-3 text-[12px]">
										<p class="font-mono text-[11px] text-ink-soft">{step.step}</p>
										{#if step.goal}<p class="text-[11px] text-ink-soft">goal: {step.goal}</p>{/if}
										{#if step.query}<p class="text-[11px] text-ink-faint">query: "{step.query}"</p>{/if}
										{#if step.candidates?.length}<p class="text-[11px] text-ink-faint">candidates: {step.candidates.map((c) => c.title).join(' · ')}</p>{/if}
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
{:else if activeTab === 'scheduled'}
	<!-- ═══════════ SCHEDULED: approved posts with countdown ═══════════ -->
	<section>
		<h2 class="mb-4 flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em] text-ink-faint">
			<Clock size={14} /> publish slot: Monday 06:00 Amsterdam
		</h2>
		{#if data.scheduled.length === 0}
			<p class="font-mono text-[11px] text-ink-faint">nothing scheduled. approve a draft to queue it for Monday.</p>
		{/if}
		{#each data.scheduled as post (post.id)}
			<div class="mb-2 flex items-center gap-3 rounded-lg border border-ink/15 bg-surface px-4 py-3">
				<Clock size={16} class="shrink-0 text-accent" />
				<span class="min-w-0 flex-1 truncate text-sm font-medium">{post.title}</span>
				<span class="shrink-0 font-mono text-[10px] text-ink-faint">approved {fmtDate(post.approvedAt)} → goes live {fmtDate(post.publishAt)}</span>
				<form method="POST" action="?/delete" use:enhance>
					<input type="hidden" name="id" value={post.id} />
					<button type="submit" class="text-ink-faint transition-colors hover:text-red-500" title="delete"><Trash2 size={14} /></button>
				</form>
			</div>
		{/each}
	</section>
{:else if activeTab === 'published'}
	<!-- ═══════════ PUBLISHED: metrics ═══════════ -->
	<section>
		<h2 class="mb-4 flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em] text-ink-faint">
			<Database size={14} /> anonymous metrics
		</h2>
		{#if data.metrics.length === 0}
			<p class="font-mono text-[11px] text-ink-faint">nothing published yet.</p>
		{:else}
			<div class="overflow-x-auto rounded-lg border border-ink/15">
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
{:else if activeTab === 'suggestions'}
	<!-- ═══════════ SUGGESTIONS: moderation ═══════════ -->
	<section>
		<h2 class="mb-4 font-mono text-[12px] uppercase tracking-[0.12em] text-ink-faint">
			pending ({data.pending.length}) · in the pool ({data.approvedSuggestions.length}) · rejected ({data.rejectedCount})
		</h2>
		{#if data.pending.length === 0}
			<p class="font-mono text-[11px] text-ink-faint">no pending suggestions.</p>
		{/if}
		{#each data.pending as s (s.id)}
			<div class="mb-2 rounded-lg border border-ink/15 bg-surface px-4 py-3">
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
{/if}
