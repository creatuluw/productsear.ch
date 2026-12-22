---
type: Decision
title: "Search gauntlet rounds 2-3: anchor-calibrated gates, pool cache, pool 100, gap-fill 177"
description: Context
status: accepted
supersedes: decisions/search-quality-gauntlet-round-2-enriched-rerank
timestamp: "2026-12-14T01:04:11.926Z"
---

# Search gauntlet rounds 2-3: anchor-calibrated gates, pool cache, pool 100, gap-fill 177

## Context

Gauntlet rounds 2-3 (after round-1's enriched rerankText + noise gate + gap-fill): user prioritized the first 10 results. Research across production search teams (cross-encoder calibration literature, ParadeDB/Weaviate/Qdrant fusion docs, HyDE studies, OpenSearch/Databricks LLM-as-judge) pointed to within-query score calibration instead of absolute floors, wider rerank pools, and corpus breadth as the remaining levers.

## Choices (commits 750f1d4, d91f108)

1. **Anchor-calibrated rerank gates** (rerank.ts): 3 frozen off-topic anchor docs ride every rerank request; baseline = median anchor score cancels the per-query offset cross-encoder training leaves free. Strong band now requires `score ≥ floor AND score − baseline ≥ CALIBRATED_GATE` (env, default 0.10); noise gate gained a margin condition. Baseline + anchor version logged per query into search_events for data-driven tuning.
2. **Pagination pool cache** (search.ts): pages 2+ slice the same ranked list as page 1 (60s TTL, default floor only) — fixes the cross-page duplicate/drop defect from Voyage score drift; suite re-run showed **0 duplicate files** across 156 captures.
3. **Rerank pool 50→100** (env RERANK_POOL): niche-relevant listings were missing the pool entirely; ParadeDB guidance recommends 100-200 per branch. Measured: P@1 0.97→0.98, P@5 +0.009, top-5s on mailchimp/calendly/GA/webpack/supabase substantially better; rel@30 −0.012 (wider pool surfaces borderline tail items) — kept for head priority.
4. **Gap-fill round 2**: 177 canonical listings (scripts/gauntlet-gapfill2.ts, batches A/B/C) targeting the 66 still-failing queries' categories.
5. **Rejected with data**: hard Δ-margin/knee cutoffs (offline simulation on judged data showed 219-285 of 1,130 genuinely-relevant results cut — 20-25% recall damage — rel30 gains were divisor-shrinking, not quality); category-consensus reordering (no measurable effect).

## Measured impact (150/150 hand-judged per round)

- **P@5: 0.460 → 0.587 → 0.727 → 0.736** (bar 0.75; per-category bar 0.65 met in all three categories: 0.728/0.728/0.752)
- **P@1: 0.655 → 0.887 → 0.967 → 0.980** — correct tool at #1 on 98% of queries
- Failed queries 101 → 90 → 76 → 80; nDCG@30 0.858 → 0.939; noise 2/6 → **0/6 across all rounds**
- rel@30: 0.380 → 0.442 → 0.430 (bar 0.60 not met — corpus-tail composition: the remaining 48 P5<0.7 queries are ceiling-limited, with only 2-3 genuinely-relevant corpus items per query)

## Consequences

- Any anchor-set change invalidates CALIBRATED_GATE/NOISE_MARGIN — re-tune from search_events margins (rerankBaseline now logged).
- The honest rel@30 ceiling with the current corpus is ~0.45-0.50; reaching 0.60 needs a corpus-composition shift (breadth beyond the AI-agent-heavy tail), not ranking changes.
- Suite re-runs are cheap (~11 min); judge-score inheritance makes re-judging only need fresh ids.

