---
type: Concept
title: Agent misbehavior logging design
description: "Planned design for detecting and resolving unwanted agent traffic. A single `agent_events` table (Postgres, te9_dev) written from `hooks.server.ts` records trap"
tags: [security, agents, admin]
timestamp: "2026-12-28T20:32:46.603Z"
---

# Agent misbehavior logging design

Planned design for detecting and resolving unwanted agent traffic. A single `agent_events` table (Postgres, te9_dev) written from `hooks.server.ts` records trap hits, 404/401/403 probe bursts, undocumented-API calls, and rate outliers (timestamp, IP, UA, path, method, status, type; ~30-day retention with prune cron).

Insights surface in an `/admin/agents` page (event feed, top offenders by IP, UA breakdown, per-IP resolve actions), with alerts via the existing utobo email wiring on trap hits. Each incident ends in a recorded decision: block, rate-limit, or ignore — enabling CIDR-level blocking rather than single IPs.

Recommended scope: trap-hit & probe logging + `/admin/agents` view + utobo email; not yet approved/built.
