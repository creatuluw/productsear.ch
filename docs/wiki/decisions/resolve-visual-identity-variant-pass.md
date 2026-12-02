---
type: Decision
title: Resolve visual identity — distinct editorial target, reached via a design-variant pass
description: Resolve targets a distinct editorial identity (magazine/blog reading experience) inside the site's token system, but the base build ships on the existing warm-paper tokens; the distinct identity is achieved in a post-launch design-variant pass once real articles exist.
tags: [resolve, visual-identity, design-variants, editorial, styling]
status: accepted
timestamp: "2026-12-02T15:00:00.000Z"
---

# Resolve visual identity — distinct editorial target, reached via a design-variant pass

## Context

Grill Q14 (turn 14) asked what resolve should look like. Resolve is reading-first content — a five-tab structured article with long-form prose — not the app-like search surface the warm-paper instrument system was built for. The homepage redesign (2026-12-02) ran a live design-variant loop over real content, and the owner reverted the first styling take after a day before landing on the current two-state home (see [[decisions/old-styling-kept-home-page-is-two-state-catalog-hero-morphs-]]).

## The choice

Owner answered **(b) + (c)**:

- **Distinct editorial identity is the target** — a magazine/blog-like reading experience: larger type, a reading-first tab layout, and its own accent treatment — all expressed within the site's existing token system (ink/canvas/accent, font-mono accents, dark-mode support).
- **Reached via a live design-variants pass** — the base build ships on the existing warm-paper tokens; once real articles exist, a variant session (like the homepage redesign) iterates live layouts and treatments toward the editorial identity.

## Alternatives

- **Site-match forever** — rejected: resolve is reading-first content, and the app-like search styling would under-serve long-form reading; a distinct reading identity is worth the polish slice.
- **Up-front bespoke design before launch** — rejected: designing against empty tabs risks another revert; variants run against real article content are cheaper and land better.

## Consequences

- **No design freeze now** — the base build reuses existing tokens and ships immediately; the editorial identity is a post-launch polish slice.
- **The variant pass needs real published articles as its material**, so it is sequenced after first publish, not before.
- **Styling stays inside the token system**, so dark mode and theme consistency are inherited rather than rebuilt.
