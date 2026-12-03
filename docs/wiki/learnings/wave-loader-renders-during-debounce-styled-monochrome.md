---
type: Learning
title: Wave loader renders during debounce, styled monochrome
description: The search wave gauge now paints as soon as a keystroke lands (`loading = true` in `onInput()` before the 500ms debounce timer fires), not only after the fetch 
tags: [frontend, search, ux]
timestamp: "2026-12-03T08:13:15.608Z"
---

# Wave loader renders during debounce, styled monochrome

The search wave gauge now paints as soon as a keystroke lands (`loading = true` in `onInput()` before the 500ms debounce timer fires), not only after the fetch begins — so it communicates activity during the whole debounce window.

Its color ramp uses `var(--color-ink)` instead of `var(--color-accent)` (#0021FF), keeping it black/gray in both themes.
