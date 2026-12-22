---
type: Decision
title: Adopt search-logging + listing enrichment as fix-phase levers
description: Every user search query must persist its matched results and quality metrics for later sharpening. Additionally, the DB can gain per-listing fields optimized fo
timestamp: "2026-12-13T21:42:17.570Z"
resource: src/lib/server/search-logs.ts
---

# Adopt search-logging + listing enrichment as fix-phase levers

Every user search query must persist its matched results and quality metrics for later sharpening. Additionally, the DB can gain per-listing fields optimized for search matching (use cases, problems solved, alternatives, when-not-to-use, keywords/tags/problem statements). Cheaper Inference rerank models are the A/B candidate for swapping `rerank-3-lite` via env var; a deferred '2048-dim re-embed' experiment becomes cheap via the alternative embedders.
