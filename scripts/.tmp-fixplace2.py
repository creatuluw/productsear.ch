import io

p = 'src/routes/+page.svelte'
s = io.open(p, encoding='utf-8').read()

# remove the misplaced modal+feed from inside the drawer conditional
# these are between the drawer's aside content and the {:else} branch
start_marker = '\t\t<!-- LLM activity feed: recent API/agent searches -->'
end_marker = '\t{/if}\n\n\t\t</aside>'
i0 = s.find(start_marker)
i1 = s.find(end_marker)
assert i0 > 0 and i1 > i0, (i0, i1)
# remove from start_marker to the {/if} at end_marker (keep the closing </aside>)
# actually: find from start_marker to just before '\t\t</aside>\n\t{:else}'
aside_close = '\t\t</aside>\n\t{:else}'
aside_idx = s.find(aside_close, i0)
assert aside_idx > 0, 'aside close not found'
s = s[:i0] + s[aside_idx:]

# remove the duplicate <style> tag
dbl = '\t<style>\n\n<style>'
if dbl in s:
    s = s.replace(dbl, '\t<style>', 1)

# now insert modal + feed AFTER the drawer conditional's {/if}
# find the {/if} that closes {#if drawerOpen} — it's the one before <style>
style_idx = s.rfind('\t<style>')
# find the last {/if} before <style>
close_idx = s.rfind('\t{/if}', 0, style_idx)
assert close_idx > 0, 'drawer {/if} not found before <style>'
# insert after that {/if}
insert_at = close_idx + len('\t{/if}') + 1  # +1 for newline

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

# remove the duplicate <style> tag
s = s.replace('\t<style>\n\n<style>', '\t<style>', 1)

io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('modal + feed re-placed after drawer conditional, duplicate style removed')
