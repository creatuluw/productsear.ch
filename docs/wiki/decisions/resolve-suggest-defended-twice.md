---
type: Decision
title: Suggest intake is defended twice — mechanical intake defenses + owner approval via the digest; suggestions carry archetypes
description: Reader suggestions are gated by mechanical intake defenses (rate limiting, honeypot, length caps, filtering) plus owner approval before they reach the ballot or digest surfacing; approval actions live inside the weekly digest email, and every suggestion is classified to an archetype for trend analysis.
tags: [resolve, suggest, moderation, spam, digest, archetypes, security, grill]
status: accepted
timestamp: "2026-12-02T14:00:00.000Z"
---

# Suggest intake: defended twice, approved via the digest, archetype-tagged

## Context

The Suggest webform is now the ballot's front door — reader submissions auto-become synopsis-ballot candidates, which means a spam wave would not just clutter the digest but literally shape which articles get written. That raises the stakes past a cosmetic cleanup problem into an editorial-integrity one. The owner is solo and already carries three human touchpoints a week (ballot choice, draft approve, digest read) — there is no room for a fourth, standalone moderation queue to babysit.

## The choice

The intake is **defended twice**. **Mechanical defenses at intake** — per-IP rate limiting, a honeypot field, length caps, and basic filtering — drop the obvious bot/volume spam before it ever reaches a human. **Owner approval before surfacing** — a submission does not appear in the ballot candidate pool or the digest's reader stream until the owner approves it. The approval actions live **inside the weekly digest email** itself: pending submissions ride the digest with approve buttons, so the digest becomes the moderation cockpit and moderation costs no separate weekly touchpoint. Every submission is also **classified to an archetype** (reusing the corpus's existing archetype taxonomy / collections) so trends analysis can answer "what are readers asking about" and cross-reference that against per-article popularity.

## Alternatives

- **Open-only** — mechanical defenses but no approval gate; submissions flow straight to the ballot. Rejected: spam would shape articles, and the owner would still have to actively triage to undo the damage.
- **Queue-only** — approval gate but no mechanical intake defenses. Rejected: a solo owner's inbox is the wrong place to absorb raw volume spam, and a rate-limited webform makes every human approval worth doing.

## Consequences

- The **digest email grows**: it now consolidates metrics + pending suggestions with approve actions + the approved/surfaced reader stream. That is deliberate — one cockpit instead of three emails.
- **`article_suggestions` gains structure**: an archetype field plus pending / approved / ballot-used state tracking (the latter feeding the dedup-and-credit machinery from the synopsis-ballot decision).
- **utobo links carry signed approve actions**, mirroring the Drum's email approval links — so an approve click in the digest is authenticated and safe, not a bare URL.
- Trend analysis becomes possible: archetype-classified submissions can be cross-referenced with article popularity to surface demand the corpus isn't yet serving.
