---
type: Decision
title: Resolve gets fresh dedicated tables, not feed_items reuse
description: Context
tags: [resolve, data-model, schema, postgres, tables]
status: accepted
timestamp: "2026-12-02T10:45:00.000Z"
resource: scripts/migration-resolve.sql
---

# Resolve gets fresh dedicated tables, not feed_items reuse

## Context

Grill Q5 (turn 5) asked how to model resolve's data. The Drum is fully deactivated (master `enabled=false` + disabled cron — see [[decisions/the-drum-deactivated]]), but its infra — `feed_items`, the utobo email pipeline, the LLM chain, the admin console, RSS/sitemap/llms patterns — is intact. Resolve's shape is different: a five-tab article (problem, solution paths, spec, your take, suggest), synopsis ballots, anonymous analytics events, and reader suggestions.

## The choice

Owner answered **(a) fresh tables** — four dedicated, app-owned tables:

- **`resolve_posts`** — one row per article; the five tabs stored as tab-structured `jsonb`, plus per-article archetype, status (draft/published), and publish metadata.
- **`synopsis_ballots`** — the weekly ballot of 5 synopses; the owner clicks one to trigger drafting.
- **`article_events`** — anonymous analytics: views, tab clicks, per-tab read time, copy-to-clipboard usage.
- **`article_suggestions`** — reader-submitted future problems from the Suggest tab, surfaced in the resolve digest.

`feed_items` stays untouched, so the Drum remains independently re-armable (the re-arm seam implied by the deactivation decision).

## Alternatives considered

- **Reuse `feed_items`** — rejected: resolve's article shape (five-tab jsonb body, ballots, events, suggestions) would warp feed_items' single-item editorial model; the two features are semantically different.
- **Hybrid (reuse some tables)** — rejected for data ownership: only generic CODE-level utilities (email-send, admin-auth) may be shared; this decision is about TABLES/data ownership, which stays clean per-feature.

## Consequences

- New migrations to create the four tables (schema in `te9_dev`).
- Drum re-arm is unaffected — resolve never writes `feed_items`.
- `article_events` grows unbounded; pruning/retention needs a later decision.
