---
type: Learning
title: Rerank preserves unmapped result fields
description: "`hybridSearch` rerank mutates `mapped[h.index]` in-place rather than rebuilding result objects, so extra fields selected in the SQL (e.g. `dateAdded` from `rain"
tags: [search, rerank]
timestamp: "2026-12-03T07:25:28.223Z"
---

# Rerank preserves unmapped result fields

`hybridSearch` rerank mutates `mapped[h.index]` in-place rather than rebuilding result objects, so extra fields selected in the SQL (e.g. `dateAdded` from `raindrop_created_at`) survive the reranking stage untouched.
