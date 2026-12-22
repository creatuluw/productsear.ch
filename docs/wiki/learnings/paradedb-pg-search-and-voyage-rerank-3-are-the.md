---
type: Learning
title: ParadeDB pg_search and Voyage rerank-3 are the new mid-2026 options
description: ParadeDB `pg_search` measured fusion 0.735 vs the current ts_rank shape 0.594 on SciFact, and Railway ships an official ParadeDB template (image swap, not re-ar
tags: [search, voyage, paradedb, railway]
timestamp: "2026-12-02T16:07:50.550Z"
---

# ParadeDB pg_search and Voyage rerank-3 are the new mid-2026 options

ParadeDB `pg_search` measured fusion 0.735 vs the current ts_rank shape 0.594 on SciFact, and Railway ships an official ParadeDB template (image swap, not re-architecture). Voyage rerank-3 (released Sep 2026) is score-calibrated to rerank-2.5 so the 0.45 floor survives migration, with biggest gains on long documents. Explicitly rejected: separate vector DB, SPLADE, ColBERT, self-hosted embedders — architecture shape is fine for the corpus size.
