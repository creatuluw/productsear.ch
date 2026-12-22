---
type: Learning
title: Reranker sees only a fraction of available analysis text
description: "`bookmark_analysis` is fully populated with rich text (purpose/how_to_use/when_to_use/tags on all 5,114 rows), but text flows differ by component: the embedding"
tags: [search, reranker, bookmark_analysis]
timestamp: "2026-12-13T22:56:07.406Z"
---

# Reranker sees only a fraction of available analysis text

`bookmark_analysis` is fully populated with rich text (purpose/how_to_use/when_to_use/tags on all 5,114 rows), but text flows differ by component: the embedding input and lexical tsv include purpose/how_to_use/relevance/tags but **not `when_to_use`** (populated on 5,113 rows, never used anywhere). Worse, `rerankText` in `search.ts` — the cross-encoder that decides relevance — only sends title·purpose·excerpt·tags·markdown, missing how_to_use, when_to_use, relevance, and category. Enriching the reranker doc is fix F1 and requires no re-embed.
