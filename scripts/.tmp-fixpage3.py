import io

p = 'src/lib/server/resolve/pipeline.ts'
# noop for this file - we're fixing +page.svelte

p2 = 'src/routes/+page.svelte'
s = io.open(p2, encoding='utf-8').read()

# 1. remove the misplaced modal+feed from inside the drawer
# find from "\t<!-- LLM activity feed" to "\t{/if}\n\n\t\t</aside>"
start_bad = s.find('\t<!-- LLM activity feed: recent API/agent searches -->')
end_bad = s.find('\t\t</aside>\n\t{:else}')
assert start_bad > 0 and end_bad > start_bad, (start_bad, end_bad)
# remove the block between them (keep the </aside> part)
s = s[:start_bad] + s[end_bad + len('\t\t</aside>\n\t{:else}') - len('\t\t</aside>\n\t{:else}'):]

# 2. remove the duplicate <style> tag
dbl_style = '\t<style>\n\n<style>'
assert s.count(dbl_style) == 1
s = s.replace(dbl_style, '\t<style>', 1)

# 3. insert modal + feed after the drawer conditional closes
# find "\t{/if}\n\n\t<style>" — the drawer close before <style>
insert_anchor = '\t{/if}\n\n\t<style>'
insert_idx = s.find(insert_anchor)
assert insert_idx > 0, f'insert anchor not found: {insert_idx}'
insert_at = insert_idx + len('\t{/if}') + 1

modal_feed = '''
\t<!-- LLM activity feed: recent API/agent searches -->
\t{#if !query && data.llmActivity?.length}
\t\t<div class="mx-auto mt-8 max-w-[640px] px-4">
\t\t\t<p class="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">agents searching now</p>
\t\t\t<div class="mt-2 space-y-1">
\t\t\t\t{#each data.llmActivity as act (act.created_at)}
\t\t\t\t\t<div class="flex items-center gap-2 text-[13px] text-ink-faint">
\t\t\t\t\t\t<span class="inline-block h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-accent/60"></span>
\t\t\t\t\t\t<span class="min-w-0 flex-1 truncate">{act.query}</span>
\t\t\t\t\t\t<span class="shrink-0 font-mono text-[10px]">{act.results} results</span>
\t\t\t\t\t</div>
\t\t\t\t{/each}
\t\t\t</div>
\t\t</div>
\t{/if}

\t<!-- work-with-LLM modal -->
\t{#if showLlmModal}
\t\t<button type="button" class="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm" onclick={() => (showLlmModal = false)} aria-label="close modal"></button>
\t\t<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
\t\t\t<div class="w-full max-w-[560px] rounded-xl border border-ink/15 bg-surface p-6 shadow-xl">
\t\t\t\t<div class="flex items-center justify-between">
\t\t\t\t\t<h2 class="font-mono text-sm font-semibold text-ink">work with LLM</h2>
\t\t\t\t\t<button type="button" onclick={() => (showLlmModal = false)} class="text-ink-faint transition-colors hover:text-ink">\u2715</button>
\t\t\t\t</div>
\t\t\t\t<p class="mt-2 text-[13px] leading-relaxed text-ink-soft">Copy this prompt into your LLM - it will search this site via the API and present the best matches for your problem.</p>
\t\t\t\t<div class="mt-4 rounded-lg border border-ink/15 bg-canvas p-4">
\t\t\t\t\t<pre class="max-h-[320px] overflow-y-auto whitespace-pre-wrap font-mono text-[12px] leading-relaxed text-ink-soft">{llmPrompt}</pre>
\t\t\t\t</div>
\t\t\t\t<div class="mt-4 flex items-center gap-3">
\t\t\t\t\t<button type="button" onclick={copyLlmPrompt} class="rounded-md bg-ink px-4 py-2 font-mono text-xs font-semibold text-canvas transition-colors hover:bg-ink/80">{llmCopied ? 'copied \u2713' : 'copy prompt'}</button>
\t\t\t\t\t<a href="/skill.md" target="_blank" rel="noopener" class="font-mono text-[11px] text-ink-faint transition-colors hover:text-accent">full usage guide \u2192</a>
\t\t\t\t</div>
\t\t\t</div>
\t\t</div>
\t{/if}
'''
s = s[:insert_at] + modal_feed + s[insert_at:]

io.open(p2, 'w', encoding='utf-8', newline='\n').write(s)
print('fixed: modal+feed moved outside drawer, duplicate style removed')
