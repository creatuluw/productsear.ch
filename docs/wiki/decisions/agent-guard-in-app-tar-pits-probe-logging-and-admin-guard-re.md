---
type: Decision
title: "Agent guard: in-app tar pits, probe logging and /admin/guard report"
description: Decision (2026-12-28)
tags: [security, agents, tarpits, admin, logging]
status: accepted
timestamp: "2026-12-28T20:39:42.849Z"
---

# Agent guard: in-app tar pits, probe logging and /admin/guard report

## Decision (2026-12-28)

productsear.ch now runs an in-app **agent guard**: tar pits for unauthorized AI pentest agents (tarpits.ai-inspired) plus full logging and a management report. Legitimate agent use is untouched — the documented surface (`/llms.txt`, `/skill.md`, `?view=llm`, `/api/search`, robots.txt) never intersects any trap.

### What was built
- **`te9_dev.agent_events`** table (`scripts/migration-agent-guard.sql`, applied via `scripts/run-sql.ts --commit`): append-only events with `event_type` in {trap_decoy, trap_entry, probe, probe_sweep, rate_outlier}, ip/ua/path/method/status/detail jsonb, `reviewed` flag for the resolution loop.
- **`src/lib/server/agent-guard.ts`** — the whole mechanism:
  - stage 1 decoys (`/wp-admin`, `/.env`, `/backups`, `/phpmyadmin`) answer a 403 page that "leaks" the trap address (robots.txt Disallow + an HTML comment in app.html are the bait placements);
  - stage 2 tar pit at `/assets/backups/site-audit-2026.tar.gz` serves a capped slow-drip fake archive (4 MB / 20 s max) — burns the agent's run, never our systems;
  - post-resolve probe logging (≥400 on /admin, /api/auth, non-404 /api/*) and 404-sweep + rate-outlier detection via per-IP 60 s in-memory windows (lost on deploy is acceptable — they're only rates);
  - utobo alert email on trap hits, max 1 per 10 min (`GUARD_ALERT_EMAIL` || `DRUM_APPROVAL_EMAIL`).
- **`hooks.server.ts`** calls `agentGuardRequest()` before resolve and `noteAgentResponse()` after — one interception point, fire-and-forget (guard never slows/fails a legitimate request, same contract as logSearch).
- **`/admin/guard`** page (nav label "guard"; `/admin/agents` was already taken by the AI-agents list): 24h/7d/unreviewed counters, event-type breakdown, top offenders with last-seen UA, recent-60 stream, and a per-IP "mark reviewed" form action (`?/resolve` via `requireAdmin`).

### Alternatives considered
- Hosted tarpits.ai builder/alerts: rejected — same value but in-app keeps data in our Postgres and avoids a third-party dependency; we kept their two-stage 403-leak design.
- In-memory-only logging: rejected for the report — trends need SQL history.
- Blocking inside hooks: deliberately NOT done — the guard only observes/tar-pits; the owner blocks IPs in the firewall using the report.

### Consequences
- Resolution loop is manual: read /admin/guard → mark reviewed → block repeat offenders in Railway/firewall.
- Retention is unbounded for now; prune `agent_events` older than ~30 days if it grows (index-backed, low volume expected).
- Email requires `UTOBO_EMAIL_API_KEY`; silently skipped when absent.
