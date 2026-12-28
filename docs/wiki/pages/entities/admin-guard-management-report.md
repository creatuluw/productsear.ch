---
type: Entity
title: /admin/guard management report
description: "Admin section for the agent-guard system (nav label `guard`; `/admin/agents` was already taken by the AI agents list). Shows 24h/7-day/unreviewed counters, even"
tags: [admin, agent-guard, postgres]
timestamp: "2026-12-28T20:40:19.581Z"
---

# /admin/guard management report

Admin section for the agent-guard system (nav label `guard`; `/admin/agents` was already taken by the AI agents list). Shows 24h/7-day/unreviewed counters, event-type breakdown, top offenders (IP, event count, distinct paths, trap hits, last-seen UA), recent-60 event stream, and a per-IP "mark reviewed" resolution loop. Backed by the `te9_dev.agent_events` Postgres table.
