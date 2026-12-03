---
type: Decision
title: "Search upgrade: rerank-3-lite + close-match tier + OR-folded lexical half with per-side RRF fusion"
description: Context
tags: [search, rerank, relevance-floor, hybrid-search, rollback]
status: accepted
timestamp: "2026-12-02T16:21:31.362Z"
---

# Search upgrade: rerank-3-lite + close-match tier + OR-folded lexical half with per-side RRF fusion

## Context

The hero promises "Describe the problem. Get listings that solve it," but `i need to deliver a report tomorrow` returned exactly 1 result (score 0.48, floor 0.45). Research (docs/research/search-quality-research-2026-12.md) diagnosed three causes: `plainto_tsquery` AND-semantics emptying the lexical half for sentence queries (its degenerate ranking then poisoned RRF via arbitrary tie-breaks over full-corpus ranks), a hard absolute floor cliff on per-query score distributions, and a 1,200-char rerank doc truncation.

## Choice (commit 046b5bb, restore point: tag `restore/pre-search-upgrade-2026-12-02`)

1. **Rerank model → rerank-3-lite** (released 2026-09-30): drop-in, same API/price; score distributions calibrated to rerank-2.5, so `RELEVANCE_FLOOR = 0.45` carries over. Verified with `scripts/calibrate-floor.ts`: good-query tops 0.86–0.90, nonsense ceiling ≈0.37, floor 0.45 still separates.
2. **Close-match tier**: band [0.36, 0.45) returned as `closeResults`/`closeTotal` and rendered under strong results on the homepage, **gated on at least one strong match existing** — nonsense queries can never surface anything (their top score sits below the floor, closing the band).
3. **Lexical repair without new infra**: OR-fold `plainto_tsquery` lexemes (replace `&` with `|`) for the ranking half; ts_headline keeps the AND query for snippet precision. Each signal contributes its own top-100 (`SIDE_K`), fused with FULL OUTER JOIN so a doc absent from one side just earns that side's absence.
4. **Rerank doc 1,200 → 4,000 chars** of page body (rerank-3's largest gains are on long documents).
5. **Eval harness** `scripts/eval-search.ts`: runs real search_logs queries through the pipeline, reports thin-page rate / close-match coverage / latency, writes a labeling worksheet for human nDCG labeling.

## Measured result

- The failing query: 1 → **11 strong + 20 close** (Gotenberg PDF conversion, MDV HTML/PDF export, deep-research report generators, chartbrew reporting platform…), 1.5s local / 2.7s prod.
- "url to markdown" (short query): unchanged quality — 49 strong, correct #1s.
- Nonsense query: 0 strong / 0 close — noise rejection intact.
- Eval over 40 real search_logs queries: 0% zero-strong pages, p50 812ms; OR-folding also helps typo/partial-typed queries ("video edut" → 49 strong).

## Rollback (both independent)

- Model only: Railway → set `RERANK_MODEL=rerank-2.5-lite` (env wins over the code default; triggers redeploy, ~1 min).
- Full code: `git reset --hard restore/pre-search-upgrade-2026-12-02 && git push --force origin main`.
- `SearchResponse` changes are additive (`closeResults`, `closeTotal`), so the env-only rollback is safe without a code revert.

## Alternatives considered and deferred

- **ParadeDB pg_search (BM25)**: measured best lexical half (0.735 vs 0.703 vector-alone on SciFact; ts_rank fusion 0.594), Railway has an official template — deferred until the labeling eval justifies the service migration. The OR-fold + per-side fusion repair is the no-migration interim.
- **2048-dim re-embed** (RTEB #9 → ~#2 territory): deferred; ~$0.36 one-off, needs coordinated dim-contract change.
- **Rerank query instructions**: skipped for now — instruction text may shift score distributions and invalidate the calibrated floor; revisit after labeling eval.
- **Decision-model floor judge** (Perplexity Decider et al.): watchlist only.

## Consequences

- `SearchResponse` gained required `closeResults`/`closeTotal` (all consumers compile — svelte-check clean).
- Resolve recall stages (floor override 0.2) are unaffected by the close tier by design; the rerank model change applies there too but is calibration-compatible.
- Re-run `scripts/calibrate-floor.ts` after any rerank-model or corpus change; the labeling worksheet feeds the ParadeDB/dims decisions.
