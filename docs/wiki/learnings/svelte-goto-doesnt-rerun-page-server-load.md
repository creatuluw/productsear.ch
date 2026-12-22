---
type: Learning
title: Svelte goto doesn't re-run PageServerLoad for search-param-only changes
description: In this app's admin pages, `goto()` navigation that only changes query params does not reliably trigger a `+page.server.ts` load re-run. Pagination prev/next as
tags: [sveltekit, pagination]
timestamp: "2026-12-03T07:59:00.939Z"
---

# Svelte goto doesn't re-run PageServerLoad for search-param-only changes

In this app's admin pages, `goto()` navigation that only changes query params does not reliably trigger a `+page.server.ts` load re-run. Pagination prev/next as `<button onclick=goto>` silently did nothing.

**Rule:** pagination/filter controls should be plain `<a href>` links with the query params, letting the browser navigate so `PageServerLoad` re-runs. For the table picker, `window.location.href` was used for a guaranteed full navigation.
