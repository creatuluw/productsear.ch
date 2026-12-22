---
type: Decision
title: Reader-driven topic sourcing with explicit reader credit
description: Weekly ballot topics are sourced from readers (with machine top-up), rather than being generated purely by the owner or algorithm. Reader-sourced topics must be
tags: [sourcing, digest, provenance]
resource: src/lib/server/resolve/pipeline.ts
timestamp: "2026-12-13T21:19:19.548Z"
---

# Reader-driven topic sourcing with explicit reader credit

Weekly ballot topics are sourced from readers (with machine top-up), rather than being generated purely by the owner or algorithm. Reader-sourced topics must be explicitly credited in the article as provenance.

This was a deliberate direction shift for the digest pipeline: reader submissions now feed the ballot directly, which makes the Suggest webform's spam defenses load-bearing for article content, not just a side channel.

## Verified mechanics (2026-12-13, against `src/lib/server/resolve/pipeline.ts`)

- `ensureWeeklyBallot()` builds the ballot with **one `draftJson` call**: exactly 3 self-explanatory candidates (title / synopsis / excerpt / archetype).
- Reader submissions are **expanded into proper problem statements, never shipped raw**; provenance is explicit — reader candidates carry `source: "reader"` plus the original `suggestion_id`, corpus top-ups carry `source: "corpus"`.
- Top-up fills **archetype coverage gaps** (up to 8 gap slugs offered to the LLM), and every candidate is deduped against **past article titles**.
- Fail-soft: if the LLM call fails, the ballot falls back to the first 3 reader submissions verbatim (truncated titles) rather than skipping a week; the stage is idempotent per ISO week.
