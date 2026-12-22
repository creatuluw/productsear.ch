---
type: Decision
title: "Feed round 11: The Floor in (type #10), Impress the Boss in as user-originated type #11; The Drum pitched (countdown mechanic)"
description: Context
tags: [feed, listings, item-types, the-floor, impress-the-boss, the-drum, disclosure, methodology-page, brainstorm, proposed]
resource: src/lib/server/feed/generators/floor.ts
status: proposed
supersedes: feed-round-10-tombola-selection-corpus-derived
timestamp: "2026-11-06T19:27:39.566Z"
---

# Feed round 11: The Floor in (type #10), Impress the Boss in as user-originated type #11; The Drum pitched (countdown mechanic)

> **Status (2026-12-14, verified against the generators).** The Floor ships as `src/lib/server/feed/generators/floor.ts` — theme tokens aggregated from the `search_misses` table, 30-day window, never raw queries — and Impress the Boss as `generators/impress-the-boss.ts`; the methodology page lives at `/feed/methodology`. The Drum was deactivated 2026-12-02 — [the deactivation ADR](the-drum-deactivated.md).

## Context

Round 11 of the corpus-feed brainstorm (2026-11-06). The user answered the round-10 grill with *"the idea: yes keep it"* (The Floor verdict) and *"q10-b"* (disclosure choice), then originated a brand-new type themselves. See [[decisions/feed-round-10-tombola-selection-corpus-derived]] for the The-Floor pitch + Q10 disclosure context.

## Newly settled this round

- **The Floor: IN — item type #10.** Themes-only, privacy-safe monthly aggregation of search misses; format as pitched in round 10.
- **Disclosure baseline: B — type tags + one methodology page.** Cards carry their type name; a single "how this feed works" page explains drafts are corpus-derived. This is now the **trust posture of every card the feed ships** (overt per-card labels A rejected; silence C rejected — one Bluesky callout could cost the credibility the concept runs on).
- **Impress the Boss: IN — item type #11, user-originated.** An item that shows the **actual result/artifact** a listing/tool/app/package/primitive produces, framed for the job role that benefits — *"the proof a person in this role could put in front of their boss."* Promises proof, not vibes. First user-originated type in the roster.
- **Feed inventory: 11 types** — One Save · Target-User Pitch · Two Futures · Ambition Path · The Pulse · Receipt cards · Resurrections · The Walk · The Tombola · The Floor · Impress the Boss.
- **Rotation math updated:** 11 types × 1 item/2 days ≈ each type surfaces every ~3 weeks.

## New pitch — "The Drum" (awaiting in/out/parked)

Not a type — a **return mechanic**: every feed card and the `/feed` header carry a live countdown to the next draw (*next item in 31:22:08*), styled as the [[pages/entities/product-search-mascot-illo-character-pack]]'s raffle drum. The 1-item-per-2-days cadence becomes an *appointment*: readers learn when the drum opens, and the Tombola draw gets an audience moment. Cheap to build, directly serves the comeback goal.

## Grill Q11 (asked, unanswered) — where do Impress-the-Boss artifacts come from?

- **A) Real output** — we run/use each tool and capture genuine artifacts. Most credible; expensive; some tools won't run.
- **B) Sourced** — pull real screenshots/demos from the tool's own docs. Cheap; goes stale; gray zone.
- **C) Drafted mock** — pipeline generates a plausible artifact, labeled illustrative. Scales; "fake demo" smell.
- **D) Hybrid, labeled** — real when feasible, sourced/mocked otherwise; every artifact card carries an origin tag *(assistant lean — credibility where it counts, honesty where it doesn't)*.

## Open branches (interview state after round 11)

- **Q11 artifact source** — asked, awaiting A/B/C/D + The Drum verdict.
- Carried parked: accounts (personalization post-accounts) · share expansion · Marginalia · Confessions · Origin card · methodology page detail.
- Interview format per [[rules/interview-questions-ship-with-lettered-options]]; pacing per [[rules/brainstorm-pacing-one-idea-one-grill-question-per]].

## Consequences if adopted

- The methodology page becomes a required deliverable (new surface) — it is the disclosure contract for all 11 types.
- Impress the Boss needs an artifact-capture/pipeline decision (Q11) before it can be built — it is the only type whose content is *output of other software*, not corpus narration.
- The Drum, if accepted, adds a live countdown component to every card + `/feed` header and gives the cadence an appointment framing.
- No code yet; this record tracks proposal state only.
