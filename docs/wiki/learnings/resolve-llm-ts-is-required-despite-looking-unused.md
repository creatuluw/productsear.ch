---
type: Learning
title: resolve/llm.ts is required despite looking unused
description: A cleanup commit wrongly deleted `src/lib/server/resolve/llm.ts`, breaking svelte-check and the build; commit `535885f` restored it. When pruning legacy-looking
tags: [build, cleanup, sveltekit]
timestamp: "2026-12-03T08:41:58.202Z"
---

# resolve/llm.ts is required despite looking unused

A cleanup commit wrongly deleted `src/lib/server/resolve/llm.ts`, breaking svelte-check and the build; commit `535885f` restored it. When pruning legacy-looking files in the resolve pipeline, verify svelte-check passes BEFORE committing — the file appears unreferenced but is needed.
