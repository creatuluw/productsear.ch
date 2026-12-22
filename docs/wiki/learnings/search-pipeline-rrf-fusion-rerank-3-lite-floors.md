---
type: Learning
title: "Search pipeline: RRF fusion + rerank-3-lite with floors"
description: Engine = RRF fusion of vector top-100 + OR-folded lexical top-100 → pool of 50 → rerank-3-lite cross-encoder → score floors 0.45 (strong) / 0.36 (close tier). L
tags: [search, architecture]
timestamp: "2026-12-13T21:27:41.069Z"
---

# Search pipeline: RRF fusion + rerank-3-lite with floors

Engine = RRF fusion of vector top-100 + OR-folded lexical top-100 → pool of 50 → rerank-3-lite cross-encoder → score floors 0.45 (strong) / 0.36 (close tier). Live search latency ~3s; no rate-limit wall at moderate query pace.
