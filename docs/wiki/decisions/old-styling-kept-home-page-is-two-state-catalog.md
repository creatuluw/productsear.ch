---
type: Decision
title: "Old styling kept; home page is two-state: catalog hero morphs into the original instrument on search"
description: "**Context.** After one day on "the drafting table" styling (cool paper, orange accent, hard corners, white header) the owner reverted it: **the original warm-pa"
tags: [frontend, design, homepage, morph, variate]
resource: src/routes/+page.svelte
status: accepted
supersedes: home-search-redesigned-to-the-catalog
timestamp: "2026-12-02T11:23:35.397Z"
---

# Old styling kept; home page is two-state: catalog hero morphs into the original instrument on search

> **Status (2026-12-14, verified against `src/app.css` + `src/routes/+page.svelte`).** The restored identity is the instrument-grade OKLCH token system — hue-165 green-tinted neutrals plus the `#0021FF` accent ("warm-paper" in this record loosely names the pre-variate styling). The two-state shape verified live: `.morph-box`/`.morph-input` class swaps, auto-opening system drawer, `prefers-reduced-motion` opt-out all present.

**Context.** After one day on "the drafting table" styling (cool paper, orange accent, hard corners, white header) the owner reverted it: **the original warm-paper + #0021FF blue identity stays** (`src/app.css` and the `+layout.svelte` header restored to git HEAD, 2026-12-02).

**What survives from the redesign** is the home page's two-state shape in `src/routes/+page.svelte`:

- **No query → the catalog hero**: promise headline ("Describe the problem. Get listings that solve it."), boxed centered search (640px, border, radius), example pills, honest vitals strip, drum section when enabled.
- **Any query → the original instrument layout** (per the owner's reference screenshot): the *same* input element morphs to the original full-width `border-b-2` underline (`text-2xl`, `focus:border-accent`), hero copy disappears, and the original two-column numbered result rows + status line + pagination render. The drawer still auto-opens during search.
- **Morph mechanics**: CSS class swap on `query` state; `.morph-box` transitions `max-width` 260ms, `.morph-input` transitions `padding`/`font-size` 260ms (house curve `cubic-bezier(.2,.7,.2,1)`), underline color 200ms; `prefers-reduced-motion` disables all of it. Script logic (search, URL sync, drawer, pagination, LLM view) is untouched.

**Supersedes.** The styling half of [[home-search-redesigned-to-the-catalog]] (drafting-table palette, radius 0, `--header-bg` white header): all reverted. The catalog-hero half is kept but now serves as the resting state of this two-state design.

**Consequences.** `git diff src/` for the redesign is now confined to `src/routes/+page.svelte`. Passed-over directions remain dead: the console, the two-pane (page); the phosphor console, the print shop (style). Gallery preserved at `.work/variate-2026-12-02/shots/`.
