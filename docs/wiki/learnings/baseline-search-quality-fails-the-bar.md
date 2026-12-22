---
type: Learning
title: Baseline search quality fails the bar mostly due to corpus gaps
description: "Judged all 150 queries by hand: rel@30 = 0.381 (bar ≥0.60), P@5 = 0.457 (bar ≥0.75), 100/150 queries fail. ~Half of failures are **corpus gaps** — the DB genuin"
tags: [evaluation, corpus]
timestamp: "2026-12-13T22:56:07.582Z"
---

# Baseline search quality fails the bar mostly due to corpus gaps

Judged all 150 queries by hand: rel@30 = 0.381 (bar ≥0.60), P@5 = 0.457 (bar ≥0.75), 100/150 queries fail. ~Half of failures are **corpus gaps** — the DB genuinely lacks canonical tools: 0 password managers, 0 cloud-cost tools, 0 node profilers, 0 FTS engines (Meilisearch/Typesense), 0 monitoring (Uptime Kuma/Netdata/Grafana), 0 image-compression classics. The engine can't return what isn't in the corpus; fix requires content enrichment, not just ranking. Other clusters: AI-agent gravity (generic agent tools crowd intent-specific results), missing noise gate, 12 duplicate-URL bookmarks.
