---
type: Learning
title: "Search-quality research Dec 2026: rerank-3 drop-in, 2048-dim re-embed, BM25 via ParadeDB, two-tier floor"
description: "Full research report: `docs/research/search-quality-research-2026-12.md` (research-only, no code changes). Trigger: query "i need to deliver a report tomorrow" "
tags: [search, research, rerank, bm25, voyage, relevance-floor, hybrid-search]
timestamp: "2026-12-02T16:07:30.264Z"
---

# Search-quality research Dec 2026: rerank-3 drop-in, 2048-dim re-embed, BM25 via ParadeDB, two-tier floor

Full research report: `docs/research/search-quality-research-2026-12.md` (research-only, no code changes). Trigger: query "i need to deliver a report tomorrow" → 1 strong match @ 0.48 vs hero promise. Key findings (Dec 2026):

1. **Diagnosis of the 1-hit page**: (a) `plainto_tsquery` AND-semantics empties the lexical half for sentence queries (measured elsewhere: 274/300 empty); degenerate text ranking + full-corpus RRF lets arbitrary tie-breaks promote junk; (b) hard `RELEVANCE_FLOOR=0.45` on uncalibrated per-query score distributions cliff-edges borderline queries; (c) reranker sees only 1200 chars of body.
2. **Voyage rerank-3 / rerank-3-lite** (Sep 30 2026) is a drop-in upgrade for rerank-2.5(-lite): same API/price/context, **score distributions calibrated to 2.5 so the 0.45 floor survives**, biggest gains on long documents; reranking atop voyage-4-large adds +6.38% NDCG@10.
3. **voyage-4-large is under-used at 1024 dims**: RTEB #9 @1024 → #6 @2048 → #2 @2048 with evolved (query instruction) prompts. Re-embed of ~4.8k listings ≈ $0.36.
4. **ts_rank + vector RRF measured WORSE than vector alone** (0.594 vs 0.703 SciFact); BM25 fusion (ParadeDB pg_search) measured best (0.735). Railway ships an official ParadeDB deploy template — pg_search+pgvector in one image. Interim no-infra fixes: OR-fold plainto lexemes, per-side LIMIT before fusion, setweight+ts_rank_cd, k=60→10.
5. **HyDE/query rewriting 2026 consensus**: targeted only (register mismatch = our exact case), search both original+rewrite and fuse, cache rewrites; never always-on.
6. **Decision models** (Perplexity Decider etc., Nov 2026) match Voyage Rerank 3 quality at 20–45% cost on reasoning-heavy queries — a candidate calibrated floor judge; watchlist.
7. Not recommended: separate vector DB, SPLADE/pg_sparse, ColBERT late-interaction, self-hosted open embedders (no GPU infra), Cohere Rerank 5 unless calibration becomes critical.

Evaluation protocol before changes: 50–100 labeled queries from search_logs (include sentence-form problem queries), track strong-match-count distribution ("1-hit page rate"), one Tier-1 change at a time, re-run scripts/calibrate-floor.ts after any rerank model change.
