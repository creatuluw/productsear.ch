---
type: Decision
title: Resolve launches as a standalone soft-launch surface — /resolve + /resolve.xml, nav-hidden
description: Resolve ships at a standalone /resolve hub with its own RSS feed, included in sitemap and llms.txt but without a nav entry until the format proves out.
tags: [resolve, surfaces, routing, rss, sitemap, llms, nav]
status: accepted
timestamp: "2026-12-02T11:00:00.000Z"
resource: src/routes/resolve/+page.svelte
---

# Resolve launches as a standalone soft-launch surface — /resolve + /resolve.xml, nav-hidden

## Context

Grill Q6 (turn 6) asked where resolve lives publicly. The Drum is fully deactivated (see [[decisions/the-drum-deactivated]]), so resolve is its own new surface, not a Drum revival. The owner wants resolve discoverable by URL, search engines, and agents from day one — but without a visible nav entry until the format proves out.

## The choice

Owner answered **(b) soft launch**:

- **`/resolve`** — a standalone hub URL listing published resolve posts. This is the canonical surface from day one.
- **`/resolve.xml`** — resolve's own RSS feed.
- **sitemap + llms.txt** — both include `/resolve`, so search engines and agents (and the searchable-corpus intent) can discover it.
- **No nav entry** — the main nav stays untouched. The nav link flips on later via the same layout-flag pattern the Drum used (a one-line flag flip, no new surface work).

## Alternatives considered

- **Full launch with nav** — rejected: adds visible commitment to a weekly cadence before the format has proven itself; nav can always flip on later.
- **Internal-only** — rejected: the owner wants search/agent discovery and real analytics from day one, which a private surface cannot give.

## Consequences

- The URL `/resolve` is the canonical, citable surface immediately; any later nav launch is additive, not a move.
- Analytics begin immediately (anonymous per-article events flow from the first published post).
- Nav later = a one-line layout-flag flip — no URL, RSS, or sitemap work repeats.
