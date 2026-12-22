---
type: Decision
title: Drum items gate on email approval — preview + Approve / Generate new / Skip mailed to the owner before anything publishes
description: Context
tags: [feed, the-drum, approval, email, editorial-workflow]
resource: src/lib/server/feed/approval.ts
status: accepted
supersedes: decisions/feed-round-12-wrap-approvals-are-per-item-admin
timestamp: "2026-12-13T21:24:17.031Z"
---

# Drum items gate on email approval — preview + Approve / Generate new / Skip mailed to the owner before anything publishes

> **Status (2026-12-13, verified against `src/lib/server/feed/approval.ts`).** Shipped as designed: the three action links are plain GETs authorized by an **HMAC token** (`HMAC(id, secret)`, hex-truncated — no token column, nothing stored), sends are **fail-soft** (a failed send leaves the card a draft for the admin console), and the preview deep-links to the listing. The gate is **dormant** since the Drum went dark on 2026-12-02 ([the deactivation ADR](the-drum-deactivated.md)); the spec's approval section (`docs/specs/the-drum.md`) still describes the older per-item admin gate — update outstanding.

## Context

The Drum's human gate lived entirely in the admin console (`/admin/feed`): draft → inline editor → per-item approval toggle → publish, with gate-off items publishing automatically (see [[decisions/feed-round-12-wrap-approvals-are-per-item-admin]]). Reviewing a draw required logging in, and an unreviewed bad draw could go live — one did this session: a LinkedIn search-results listing ("leerkrachten basisonderwijs groningen - Google Zoeken") was drawn and published, then had to be removed from DB + site by hand.

## Choice

Every newly drawn Drum item is **first emailed to the owner (creatuluw@gmail.com)** containing the item preview plus three action buttons:

- **Approve** — publish the item
- **Generate new** — discard it and immediately redraw (a fresh card is drawn on the spot)
- **Skip this one** — discard it; the next draw comes due at the regular cadence. **The rotation cursor does not advance** — the skipped draft is deleted, so `totalDraws()` (= `count(feed_items)`) is unchanged and the same rotation slot is re-attempted next draw. (The original "advance the rotation" wording was wrong; verified against `approval.ts` + `queries.ts` 2026-12-13.)

Nothing publishes without an explicit approval click from that email.

## Alternatives considered

- Keep auto-publish with post-hoc admin toggles (round-12 behavior): bad items go live before anyone sees them, and must be retracted after the fact.
- Admin-console-only approval: adds a login step and hides the preview behind the queue UI.

## Rationale

Inbox-native, zero-login review with the preview inline. Bad drafts die before publication instead of being retracted afterward; the owner stays in the loop without touching the admin console.

## Consequences

- The draw pipeline needs a pending/unpublished state per drawn item until an email action lands.
- The three email buttons must hit approval endpoints that are safe to expose in mail — **shipped as unforgeable HMAC capability tokens** (`approvalTokenFor()` in `src/lib/server/feed/approval.ts`: `HMAC(id, secret)` truncated, no token column, nothing to store), sent as plain GET links (`/api/feed/approve?id=…&token=…&action=approve|regenerate|skip`).
- Ties into the daily Europe/Amsterdam draw (retimed to 06:00 later the same day — see the companion cadence decision).
- The admin console keeps the queue/inline editor as the secondary editorial surface (publish/retract/delete).
- The converged spec at `docs/specs/the-drum.md` needs its approval section updated to the email-first gate.
- **Deactivated 2026-12-02**: The Drum is dark behind the master switch (see [the deactivation ADR](the-drum-deactivated.md)); the email-gate code remains intact for reactivation.
