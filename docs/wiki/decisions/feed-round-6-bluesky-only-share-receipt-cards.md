---
type: Decision
title: "Feed round 6: Bluesky-only share; Receipt cards accepted"
description: Context
tags: [[feed, listings, item-types, receipt-cards, bluesky, share, resurrections, brainstorm, proposed]]
resource: src/lib/server/og.ts
status: proposed
supersedes: feed-stream-runs-on-rotation-personalization-post
timestamp: "2026-12-13T21:19:19.548Z"
---

# Feed round 6: Bluesky-only share; Receipt cards accepted

> **Status (2026-12-13, verified against `src/lib/server/og.ts`).** Receipt cards shipped — as the shared OG builder in `src/lib/server/og.ts`, rendered by `@resvg/resvg-js` (see [[decisions/receipt-card-og-images-hand-built-svg-resvg-resvg]] and the shared-cards ADR that extends it). "Still unbuilt" below is historical. The Drum's feed surface — including these cards — went dark on 2026-12-02 ([the deactivation ADR](the-drum-deactivated.md)).

## Context

Round 6 of the corpus-feed brainstorm (2026-11-06). Continues the round-5 ledger. The user's round-6 answer to grill Q5 (unit of sharing): *"q5 - lets first only add a bluesky share button + keep the idea"* — a deliberate scope-down rather than picking A/B/C wholesale.

## Newly settled this round

- **Receipt cards: accepted** ("keep the idea"). Every feed item auto-renders a shareable card in the riso/instrument-grade identity — claim on top, proof underneath (the listing plus 2 nearest neighbors).
- **Share primitive v1 = a single Bluesky share button.** User-scoped: no copy-image/copy-link, no other networks at launch. The generated card still earns its build cost as the OG preview on the shared link. Q5's original A/B/C (card image vs link vs both) is parked inside the share-expansion branch rather than answered.
- **All stated criteria gaps now closed:** 80% novel ✓ · 20% surprise ✓ (The Pulse) · rotation coverage ✓ · sharing ✓ (Bluesky button) · return mechanics ✓ (One Save + rotation rhythm).

## Confirmed item-type set (6)

1. **One Save**
2. **Target-User Pitch** — synthetic personas from `bookmark_analysis.who`
3. **Two Futures**
4. **Ambition Path**
5. **The Pulse** — weekly corpus statistics
6. **Receipt cards** — share primitive + card renderer

## New idea pitched this round — "Resurrections" (awaiting in/out/parked)

Promoted from the round-1 unclaimed menu to a concrete pitch: the corpus surfaces a save untouched for 300+ days — *"Saved 14 months ago, never returned to. Here's why it deserves a second life."* One short pitch + a Two-Futures-style glimpse of what it enables. Emotional hook: guilt + hope; every reader recognizes their own graveyard. Cheapest type to generate — a date query plus a draft, no new data dependencies.

**Grill Q6 (asked, unanswered) — how much feed ships in v1?**
- A) All types at launch — full arsenal, heavier build, slower to ship
- B) 3 core types first — One Save + Target-User Pitch + Two Futures; Pulse, Path, Receipts layer in weekly (assistant lean — the spine proves the format fast)
- C) 2 types only — One Save + Pulse; angle-types after real readers exist

Plus: is Resurrections in, out, or parked?

## Open branches (interview state after round 6)

- **Q6 v1 scope** — asked, awaiting A/B/C + Resurrections verdict.
- **Share expansion** (new, parked this round): copy-image/link, other networks — the deferred A/B/C unit-of-sharing question lives here.
- Carried parked: persona attribution · accounts (personalization post-accounts) · rotation calendar. Interview format per [[rules/interview-questions-ship-with-lettered-options]]; pacing per [[rules/brainstorm-pacing-one-idea-one-grill-question-per]].

## Consequences if adopted

- Share surface is one Bluesky intent button per feed item at v1 — no image asset pipeline, no multi-network config until the expansion branch reopens.
- Draft-generation pipeline now spans six item types; Resurrections would be a seventh with the cheapest generation cost of all.
- Still unbuilt — no code yet; this record tracks proposal state only.
