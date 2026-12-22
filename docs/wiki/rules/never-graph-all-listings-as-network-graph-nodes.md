---
type: Rule
title: Never graph all listings as network-graph nodes
description: AnyChart's SVG force layout chokes and becomes unreadable at 5k+ nodes. Always aggregate to ~30 archetype hubs with co-occurrence edges (pairwise via `jsonb_arr
tags: [frontend, graph, performance]
timestamp: "2026-12-13T22:14:30.556Z"
---

# Never graph all listings as network-graph nodes

AnyChart's SVG force layout chokes and becomes unreadable at 5k+ nodes. Always aggregate to ~30 archetype hubs with co-occurrence edges (pairwise via `jsonb_array_elements_text`, `x.name < y.name`), and use drill-down views for individual listings.
