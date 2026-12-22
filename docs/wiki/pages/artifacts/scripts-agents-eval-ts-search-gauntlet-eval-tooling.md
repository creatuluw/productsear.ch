---
type: Artifact
title: scripts/agents-eval.ts — search gauntlet eval tooling
description: "Stage-trace diagnostic that replicates the hybrid-search pool, scores canonical listings with the real reranker, and reports where each item falls (pool miss vs"
tags: [search, eval, tooling]
timestamp: "2026-12-22T09:28:02.805Z"
---

# scripts/agents-eval.ts — search gauntlet eval tooling

Stage-trace diagnostic that replicates the hybrid-search pool, scores canonical listings with the real reranker, and reports where each item falls (pool miss vs rerank miss). Supports a pool-size argument; paired with `scripts/agents-smoke.ts` for end-to-end checks. Use for future gauntlet rounds.
