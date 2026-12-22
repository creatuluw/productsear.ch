---
type: Decision
title: Home/search redesigned to "the catalog" on "the drafting table" styling with white header
description: **Context.** A variate session (2026-12-02) put three layout takes and three styling takes in front of the owner as live variants on `src/routes/+page.svelte` a
tags: [frontend, design, homepage, styling, variate]
resource: src/routes/+page.svelte
status: accepted
timestamp: "2026-12-02T11:03:36.332Z"
---

# Home/search redesigned to "the catalog" on "the drafting table" styling with white header

> **Status (2026-12-14, verified against `src/app.css`).** The styling half was reverted the same day — [the two-state ADR](old-styling-kept-home-page-is-two-state-catalog.md) — and the surviving identity is the instrument-grade OKLCH system (green-tinted hue-165 neutrals, `#0021FF` accent, radius 0.375rem; [the instrument-grade ADR](shift-visual-design-to-instrument-grade-precision.md)). The catalog-hero layout survives as the resting state of the two-state homepage.

**Context.** A variate session (2026-12-02) put three layout takes and three styling takes in front of the owner as live variants on `src/routes/+page.svelte` and `src/app.css`; all positions were rendered and screenshot-verified against localhost:5173 before the verdict.

**The choice.**

- Home/search page = **position 4, "the catalog"**: a landing hero stating the promise ("Describe the problem. Get listings that solve it." lifted from the meta description), boxed centered search, honest vitals strip (listings / +30d / analyzed / synced); once a query exists the hero collapses and results render as purpose-forward cards in a 1/2/3-column grid. All script logic (search, URL sync, drawer, pagination, LLM view) is unchanged.
- Site styling = **position 2, "the drafting table"**: cool blueprint paper (neutrals hue ~250), safety-orange marking accent (`--accent: oklch(0.6 0.19 45)`), hard corners (`--radius: 0rem`), drafting-blue `--signal`. Replaces the warm paper + #0021FF blue identity from the agentos-sdk.dev extraction.
- Plus a small edit on the winner: **white header** — new semantic token `--header-bg` (pure white `oklch(1 0 0)` light / elevated `oklch(0.225 0.022 255)` dark) consumed by the sticky header in `+layout.svelte` as `bg-header-bg/90`.

**Alternatives passed over (dead directions, do not re-offer as fresh ideas).** Page: "the console" (terminal prompt + numbered log), "the two-pane" (sticky vitals rail). Style: "the phosphor console" (dark-by-default terminal, inverts toggle semantics), "the print shop" (ink-as-accent, loses interactive color).

**Consequences.** The visual identity ADR ("adopt-agentos-sdk-dev-visual-design-system") is superseded in practice: palette and radius tokens in `src/app.css` now carry the drafting-table voice while the semantic-token architecture (`@theme inline`, `html.dark` swap) is unchanged. Gallery + screenshots of every position preserved at `.work/variate-2026-12-02/shots/`. Changes are uncommitted; svelte-check and vite HMR verified clean.
