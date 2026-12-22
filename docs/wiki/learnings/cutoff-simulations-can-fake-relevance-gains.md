---
type: Learning
title: Cutoff simulations can fake relevance gains — track lost-good-results alongside the metric
description: When a relevance bar is precision-shaped (rel@30 with divisor = returned count), hard cutoffs look like huge wins in offline simulation but are often metric-gam
tags: [search, evaluation, calibration, metrics, gauntlet, gotcha]
timestamp: "2026-12-14T01:04:11.958Z"
---

# Cutoff simulations can fake relevance gains — track lost-good-results alongside the metric

When a relevance bar is precision-shaped (rel@30 with divisor = returned count), hard cutoffs look like huge wins in offline simulation but are often metric-gaming: cutting junk-tail items shrinks the divisor faster than it removes zeros. Measured on productsear.ch judged data (round 2, 2026-12-13): delta-margin/knee variants lifted simulated rel30 from 0.407 to 0.785 but cut 219-285 of 1,130 genuinely-relevant (judged-2) results — 20-25% recall damage — while P@5 barely moved for gentle variants. The tell: track "lost-2s" (good results the variant removes) alongside the metric. If lost-2s > a few percent, the gain is divisor arithmetic, not user value. Anchor-baseline calibration (measuring each query's noise floor with injected off-topic docs) attacks the same junk WITHOUT cutting real results — it separates 0-scored from 2-scored items by removing the per-query offset instead of slicing the ranked list.

tags: [search, evaluation, calibration, metrics, gauntlet, gotcha]
