---
type: Learning
title: Broad queries saturated the old 100-doc pool
description: "For broad queries like 'agent harness', the 'strong' count capped at exactly 100 — the effective visible surface (top 20) was a rerank-noise lottery over a trun"
tags: [search]
timestamp: "2026-12-22T09:28:02.790Z"
---

# Broad queries saturated the old 100-doc pool

For broad queries like 'agent harness', the 'strong' count capped at exactly 100 — the effective visible surface (top 20) was a rerank-noise lottery over a truncated pool. After raising the pool to 300, niche-query strong counts went 100 → ~297. A saturated strong-count at the pool size is a diagnostic signal of retrieval truncation.
