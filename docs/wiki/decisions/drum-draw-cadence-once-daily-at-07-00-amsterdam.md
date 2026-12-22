---
type: Decision
title: "Drum draw cadence: once daily at 07:00 Amsterdam time"
description: Context
resource: .github/workflows/feed-draw.yml
tags: [feed, the-drum, cron, cadence, timezone]
status: accepted
supersedes: decisions/feed-round-9-cadence-1-item-2-days-admin
superseded_by: decisions/drum-draw-retimed-to-06-00-amsterdam-cron-05-03
timestamp: "2026-12-13T21:19:19.548Z"
---

# Drum draw cadence: once daily at 07:00 Amsterdam time

> **Status (2026-12-13, verified against `.github/workflows/feed-draw.yml`).** Historical: the 07:00 slot was overridden to 06:00 Amsterdam the same day ([the retime ADR](drum-draw-retimed-to-06-00-amsterdam-cron-05-03.md)) and the single cron was widened to the miss-proof morning window + evening catch-up on 2026-11-13 ([the miss-proof ADR](drum-draw-schedule-made-miss-proof-cron-redundancy.md)). The daily cadence gate still stands in code, but the Drum is dark since 2026-12-02 ([the deactivation ADR](the-drum-deactivated.md)) and the schedule is disabled on GitHub.

## Context

The Drum's draw cadence since [[decisions/feed-round-9-cadence-1-item-2-days-admin]] was **1 item / 2 days** (admin-configurable, 1–720h range), with the GitHub Actions draw cron (`feed-draw.yml`) firing daily at 09:07 UTC and no-oping until the cadence gate said DUE.

## Choice

The drum draws **once a day, in the morning at 07:00 Amsterdam time** (`Europe/Amsterdam`, DST-aware).

## Alternatives considered

- Keep the 2-day cadence: too slow for a daily appointment surface; the owner wants a morning edition.
- Multiple draws per day: more items than the owner can review through the email approval gate.

## Rationale

A predictable morning rhythm; the draw directly feeds the approval email (companion decision) so the day's item lands in the inbox first thing.

## Consequences

- The schedule must pin `Europe/Amsterdam`, not a fixed UTC hour — Amsterdam shifts UTC+1/UTC+2 with DST, so a fixed UTC time would drift an hour twice a year (GitHub Actions cron is UTC-only; the offset must be computed or the workflow adjusted seasonally).
- Cadence settings (`feed_settings` / admin console) move from the 2-day default to the daily 07:00 schedule; the "next draw in …" countdown now targets a daily 07:00 clock time.
