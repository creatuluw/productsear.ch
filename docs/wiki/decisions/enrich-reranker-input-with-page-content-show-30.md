---
type: Decision
resource: src/lib/server/search.ts
title: Enrich reranker input with page content; show 30 results
description: Context
tags: [search, rerank, retrieval, voyage]
status: accepted
timestamp: "2026-12-13T21:19:19.548Z"
---

# Enrich reranker input with page content; show 30 results

> **Status (re-verified 2026-12-14 against `src/lib/server/search.ts`).** The core choice still holds — the reranker sees page content, read from raw DB rows, API payload stays lean. Four things moved since: the doc cap is **4,000 chars** (was 1,200 — rerank-3's largest gains are on long docs; [the search-upgrade ADR](search-upgrade-rerank-3-lite-close-match-rrf.md)), the result count is back to **20/page** (the same-day redesign `9b199a1` reverted the 30; the `hybridSearch` default and both live call sites pass 20), rerank `top_k` covers the **whole pool** — **100** since 2026-12-14 (`RERANK_POOL` env; [the gauntlet rounds 2-3 ADR](search-gauntlet-rounds-2-3-anchor-calibrated-gates.md)) — because the close-match band needs pool-wide scores, and the rerank doc text itself gained the analysis fields (category / when_to_use / how_to_use / relevance) in gauntlet round 2 ([round 2 ADR](search-quality-gauntlet-round-2-enriched-rerank.md)).

## Context

A user searched `"i am looking for a tool that lets me process videos and edit them after"` and expected MotionClone (a video-editing tool bookmark) in the results — it wasn't even listed. Stage-by-stage diagnosis showed:

- Retrieval was **fine**: MotionClone made the RRF pool at #35/50 (vec #44, text #33).
- The **cross-encoder reranker dropped it**: score 0.641 → rerank #32, cut at `limit=20`.

Root cause: the reranker only saw `title · purpose · excerpt · tags` — metadata. The actual signal ("rebuild a video as an *editable* project, export MP4") lives in the page body, which the **embedder sees but the reranker didn't**. So a doc could be found by the vector side yet under-scored by the rerank side.

## Decision

1. **Enrich the rerank doc text with page content**: `rerankText()` in `src/lib/server/search.ts` appends the first N chars of `bookmark_content.markdown` (via `LEFT JOIN te9_dev.bookmark_content`) — **1200 chars at adoption, raised to 4000** (`RERANK_DOC_CHARS`) with the rerank-3-lite upgrade, which handles 32k tokens and gains most on long docs (see [the search-upgrade ADR](search-upgrade-rerank-3-lite-close-match-rrf.md)). Rerank runs over the **raw DB rows** (which carry `markdown`), not the mapped `SearchResult` API payload — the payload deliberately stays lean (no markdown shipped to the client).
2. **Show 30 results instead of 20**: `limit` was raised 20 → 30 at the call sites in `decb723` — **but the instrument redesign (`9b199a1`, one hour later) reintroduced 20/page**, and all surfaces (home, `/api/search`, llm views) paginate at **20** today. The enrichment half of this decision is live; the 30-result half is not.

> **Update (2026-12-02/03).** Verified against `search.ts`: `RERANK_DOC_CHARS = 4000` (was 1200), `RERANK_POOL = 50` unchanged, and `SearchResult` gained `dateAdded` (from `raindrop_created_at` — still markdown-free). Measured ranks below (MotionClone #32 → #20-21) were taken at 1200 chars.

Measured: MotionClone moved rerank #32 → **#20-21**, stable across 4 runs (~1s end-to-end latency, slightly up due to longer rerank docs). A/B on the UI's example queries showed no regression (same #1s, minor top-5 shuffles).

## Alternatives considered and rejected

- **Bigger pool (50 → 100)**: no help at adoption — slightly *worse*, more competition for the cross-encoder. **Reversed 2026-12-14**: the pool is now 100 (`RERANK_POOL` env) — the gauntlet showed canonical tools missing the pool entirely on queries with many relevant items (P@1 0.97 → 0.98; [rounds 2-3 ADR](search-gauntlet-rounds-2-3-anchor-calibrated-gates.md)).
- **Conversational-query trimming** (stripping filler like "i am looking for a tool that…"): no measurable effect on ranks.
- **Shipping markdown in `SearchResult`**: rejected — bloats the API payload for no reason; rerank reads from raw rows instead.

## Consequences

- Reranker and embedder now see the same evidence, at least up to 1200 chars.
- A corpus genuinely dense in a topic (20+ strong video tools) can still push any single item to the edge — the wider 30-result band absorbs that.
- Rerank scores cluster tightly; expect ±2 rank variance run-to-run ([[voyage-rerank-2-5-lite-has-run-to-run-rank-variance]]).
- Extends (does not replace) [[adopt-cross-encoder-reranking-voyage-rerank-2-5]]; the pool-then-rerank-fallback shape is unchanged ([[pool-then-rerank-with-graceful-fallback-for]]).
- Committed as `decb723`.
