---
type: Decision
title: Digest lands Friday; approved articles publish Mondays — approval gates, schedule preferred
description: The weekly digest cockpit lands Friday afternoon; the owner's approve click is the only publish gate, and approved-and-waiting fresh articles publish on Monday by preference via a scheduled slot.
tags: [resolve, digest, scheduling, publication, pipeline, grill]
status: accepted
timestamp: "2026-12-02T13:00:00.000Z"
resource: src/lib/server/resolve/scheduler.ts
---

# Digest lands Friday; approved articles publish Mondays — approval gates, schedule preferred

## Context

Grill Q13 (turn 13) asked when the weekly digest should land relative to the synopsis ballot. The digest is the **digest cockpit** — the owner's single operations surface for metrics, suggestion moderation, and the approved reader stream (see [[decisions/resolve-suggest-intake-defended-twice-approval-via-digest-archetypes]]). Because the whole pipeline is human-gated at three touchpoints, "when the email lands" and "when an article publishes" are two different questions: the first is a review cadence, the second is governed by the owner's process.

## The choice

Owner answered **(b) Friday-afternoon digest + approvals gate publication, Monday is the preferred publish slot**:

- **Digest lands Friday afternoon** — the week closes with the cockpit review; approvals land before the weekend.
- **Approval is the publish gate** — nothing publishes without the owner's approve click; the owner's process sets the pace. An approved-midweek draft does *not* publish immediately.
- **Approved fresh articles publish on Monday by preference** — approval makes a post *eligible*; the Monday slot is the *schedule*. The system publishes approved-and-waiting fresh articles on Monday, but the owner's approval always remains the trigger.
- **Approval on a Monday publishes into that day's slot** — an approval landing on Monday goes out that day rather than waiting a full extra week.

## Alternatives

- **Monday digest** — rejected: pushes the cockpit review to the start of the week, so approvals and drafting land late and the Monday publish slot slips to later in the week.
- **Ballot-tied digest** — rejected: ties the ops cockpit to the ballot's own cadence, so metrics and moderation would wobble whenever the ballot moved; a fixed Friday close keeps the cockpit predictable.

## Consequences

- **Weekly rhythm**: synopsis ballot early week → draft midweek → Friday-afternoon digest review → Monday publish. The owner's three touchpoints spread cleanly across the week.
- **`resolve_posts` gains scheduled/published state** plus a `publish_at` / publish-slot concept — an article can be *approved but waiting* (scheduled) before it is *published*.
- **A "next Monday" scheduler joins the pipeline** — the scheduled publish of approved-and-waiting fresh articles is part of the processing pipeline, not a manual step.
