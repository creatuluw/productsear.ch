---
type: Learning
title: bookmark_archetypes is the clustering backbone; raw category is unusable
description: `te9_dev.bookmark_archetypes` assigns each of ~5,120 listings 1–4 archetypes from a 30-item taxonomy via `jsonb_array_elements_text(archetypes)`. The raw `bookm
tags: [db, archetypes]
timestamp: "2026-12-13T22:14:30.480Z"
---

# bookmark_archetypes is the clustering backbone; raw category is unusable

`te9_dev.bookmark_archetypes` assigns each of ~5,120 listings 1–4 archetypes from a 30-item taxonomy via `jsonb_array_elements_text(archetypes)`. The raw `bookmark_analysis.category` column has ~1,320 near-duplicate labels — always roll up through archetypes for any aggregation or visualization.
