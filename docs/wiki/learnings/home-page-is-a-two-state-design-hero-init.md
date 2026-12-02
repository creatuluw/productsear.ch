---
type: Learning
title: "Home page is a two-state design: hero init morphing to classic search results"
description: `src/routes/+page.svelte` keeps the catalog hero (promise headline, centered boxed search, example pills) as the init state. The *same* input element morphs — v
tags: [frontend, design, search]
timestamp: "2026-12-02T11:24:02.420Z"
---

# Home page is a two-state design: hero init morphing to classic search results

`src/routes/+page.svelte` keeps the catalog hero (promise headline, centered boxed search, example pills) as the init state. The *same* input element morphs — via a CSS class swap on `query` — from boxed/centered (640px, border) to the original full-width #0021FF underline layout with two-column numbered result rows once the user types. Search/URL/drawer script logic is untouched; only the markup/CSS around it changed. The morph uses 260ms house-curve easing and is fully disabled under `prefers-reduced-motion`.
