---
type: Learning
title: "Side truncation was the real search bottleneck, not rerank"
description: "In `src/lib/server/search.ts` hybrid search, the per-side top-100 truncation (SIDE_K) dropped candidates at vec-rank 100–300 *before* RRF fusion ever saw them. "
tags: [search, retrieval]
timestamp: "2026-12-22T09:28:02.750Z"
---

# Side truncation was the real search bottleneck, not rerank

In `src/lib/server/search.ts` hybrid search, the per-side top-100 truncation (SIDE_K) dropped candidates at vec-rank 100–300 *before* RRF fusion ever saw them. Items that made the 100-doc pool nearly always reranked STRONG (0.80–0.92, often top-10), so retrieval misses were the dominant failure mode for niche queries on the 5,581-listing corpus.
