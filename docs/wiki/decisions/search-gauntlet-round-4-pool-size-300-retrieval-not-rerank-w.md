---
type: Decision
title: "Search gauntlet round 4: pool size 300 — retrieval, not rerank, was the recall bottleneck"
description: Context
tags: [search, retrieval, pool-size, gauntlet, dedupe]
status: accepted
timestamp: "2026-12-22T09:20:45.155Z"
---

# Search gauntlet round 4: pool size 300 — retrieval, not rerank, was the recall bottleneck

## Context

Round 4 of the search gauntlet: 10 human-style "coding agents / agent harness" queries against the live API, compared against DB ground truth (20 hand-verified canonical listings, scripts/agents-eval.ts traces each through every pipeline stage).

## Diagnosis

The reranker was almost never the problem. Whenever a canonical listing made the 100-doc pool it scored STRONG (0.80–0.92, often rerank #1–#10). The misses were **pool misses**: per-side top-100 truncation (SIDE_K) dropped items sitting at vec-rank 100–300 before fusion — e.g. cline, zot.sh, deepseek-harness, deepagents, maka each missed the pool on several queries. At pool 300 nearly all are recovered with identical p50 latency (~1.4–2.1s/query; Voyage batches server-side).

Secondary defect: raindrop-synced URL variants (`openai/symphony` vs `…?ref=dailydev`) occupied duplicate pool/result slots.

## Choice (commit fa86fba)

1. `RERANK_POOL` 100 → **300** and `SIDE_K` 100 → **300** (kept equal — side truncation, not fused rank, was the bottleneck). Env-overridable as before; rollback = `RERANK_POOL=100`.
2. Pool dedupe by normalized URL (strip `?#`), first occurrence = best RRF rank.

## Consequences

- ~3x rerank tokens on uncached queries; pool cache keeps it page-1-only per query.
- Broad topical queries now return ~300 strong results (poolLimited=true); top-20 ordering is rerank-dominated, which is the honest ranking.
- Floors/gates untouched — calibration unaffected (same model, same doc length).
- Eval tooling lives at `scripts/agents-eval.ts` (stage trace, pool-size arg) and `scripts/agents-smoke.ts` (end-to-end hybridSearch check).
