---
type: Rule
title: Seeds must use the real search pipeline, not naive keyword queries
description: Any seed/demo data generation should go through the same path the live pipeline uses (derive queries from the problem → hybrid search + rerank → LLM notes), nev
tags: [seed, search, quality]
timestamp: "2026-12-02T12:21:29.506Z"
---

# Seeds must use the real search pipeline, not naive keyword queries

Any seed/demo data generation should go through the same path the live pipeline uses (derive queries from the problem → hybrid search + rerank → LLM notes), never a bypass like `purpose ILIKE '%report%'` ordered by save recency. Evidence: seed keyword matching once surfaced an opinion essay and agent dashboards for a 'reporting' demo; the hybrid-search path picked three genuinely relevant tools (csvtochat, data-formulator, mviz).
