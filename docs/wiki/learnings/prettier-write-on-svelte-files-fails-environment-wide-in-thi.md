---
type: Learning
title: prettier --write on .svelte files fails environment-wide in this repo
description: "Running `npx prettier --write <file>.svelte` in this repo (Windows, prettier v3 + prettier-plugin-svelte as of 2026-12-28) fails with `TypeError: getVisitorKeys"
tags: [prettier, tooling, windows]
timestamp: "2026-12-28T20:39:47.311Z"
---

# prettier --write on .svelte files fails environment-wide in this repo

Running `npx prettier --write <file>.svelte` in this repo (Windows, prettier v3 + prettier-plugin-svelte as of 2026-12-28) fails with `TypeError: getVisitorKeys is not a function` — for ALL .svelte files, not just new ones. The plugin stack is broken in this checkout; don't treat the failure as a problem with the file being formatted, and don't try to "fix" formatting by hand. TS files format fine.
