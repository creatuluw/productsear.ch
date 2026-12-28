---
type: Learning
title: agent_events table events and alert routing
description: "`te9_dev.agent_events` logs trap hits, probes (≥400 on `/admin`/`/api/auth`/`/api/*`), 404 sweeps (≥15/min), and rate outliers (≥180 req/min) with IP, user-agen"
tags: [postgres, agent-guard, env-vars]
timestamp: "2026-12-28T20:40:19.601Z"
---

# agent_events table events and alert routing

`te9_dev.agent_events` logs trap hits, probes (≥400 on `/admin`/`/api/auth`/`/api/*`), 404 sweeps (≥15/min), and rate outliers (≥180 req/min) with IP, user-agent, path, status — written fire-and-forget from `hooks.server.ts`. Email alert (max 1 per 10 min on tar-pit hits) routes via `GUARD_ALERT_EMAIL`, falling back to `DRUM_APPROVAL_EMAIL`, silently skipped if utobo isn't configured.
