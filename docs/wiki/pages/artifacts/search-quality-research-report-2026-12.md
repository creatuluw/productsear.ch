---
type: Artifact
title: Search quality research report (2026-12)
description: "`docs/research/search-quality-research-2026-12.md` — diagnosis of the 1-hit failure plus ranked upgrade path: (1) rerank-2.5-lite → rerank-3-lite (drop-in, floo"
tags: [search, research]
timestamp: "2026-12-02T16:07:50.514Z"
---

# Search quality research report (2026-12)

`docs/research/search-quality-research-2026-12.md` — diagnosis of the 1-hit failure plus ranked upgrade path: (1) rerank-2.5-lite → rerank-3-lite (drop-in, floor-calibrated), (2) OR-fold lexemes + per-side LIMIT before RRF, k=10, (3) rerank over ~4k chars + query instruction, (4) two-tier results instead of hard floor, (5) re-embed at voyage-4-large 2048 dims, (6) ParadeDB `pg_search` (official Railway template) only if evals justify.
