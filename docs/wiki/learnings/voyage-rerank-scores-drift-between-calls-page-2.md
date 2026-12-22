---
type: Learning
title: Voyage rerank scores drift between calls — page-2 re-rank can duplicate page-1 items
description: During the 2026-12-13 search gauntlet, post-fix captures showed the same bookmark id appearing twice within one /api/search response's merged top-30 (pages 1+2)
tags: [search, voyage, rerank, pagination, determinism]
timestamp: "2026-12-13T22:55:29.875Z"
---

# Voyage rerank scores drift between calls — page-2 re-rank can duplicate page-1 items

During the 2026-12-13 search gauntlet, post-fix captures showed the same bookmark id appearing twice within one /api/search response's merged top-30 (pages 1+2). Root cause: each page re-runs the full hybrid pipeline including the Voyage rerank call, and rerank scores drift by ~0.001-0.005 between identical calls (non-deterministic cross-encoder inference). Items near the floor/ordering boundary therefore swap between page 1 and page 2, duplicating some and dropping others from the union. Baseline captures happened to avoid it; the enriched rerankText made more scores cluster near ties, exposing it.

Fix options (not yet implemented): cache the reranked pool per query for the pagination session (short TTL), or make the SQL pool order fully deterministic and slice pages from a stored pool. For measurement harnesses, dedupe merged top-30 by id (keep first occurrence) as done in .work/gauntlet/diff-runs.ts.

**Fixed 2026-12-14**: the per-query pool cache (60s TTL, default floor) serves pages 2+ from the same ranked list page 1 returned — cross-page duplicate/drop defect gone (0 duplicates across 156 suite captures; [the gauntlet rounds 2-3 ADR](../decisions/search-gauntlet-rounds-2-3-anchor-calibrated-gates.md)).

tags: [search, voyage, rerank, pagination, determinism]
