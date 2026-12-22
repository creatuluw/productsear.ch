---
type: Rule
title: Don't raise the global distance floor to fight noise — use a suspicious-query gate
description: "Sweeping relevance floors showed raising the global threshold is the wrong lever: noise spans all distance bands (0.625–0.803 vs legit max 0.72), and at floor 0"
tags: [search, noise-gate]
timestamp: "2026-12-13T22:56:07.649Z"
---

# Don't raise the global distance floor to fight noise — use a suspicious-query gate

Sweeping relevance floors showed raising the global threshold is the wrong lever: noise spans all distance bands (0.625–0.803 vs legit max 0.72), and at floor 0.55 we'd drop 14% of good results to remove only half the junk. Legit far-queries also have good results at 0.50–0.60. The safe data-backed gate: **vec top-1 distance ≥ 0.62 AND best rerank score < 0.52 → return empty page** (feeds search_misses). Verified: catches both failing noise queries; only one legit far-query trips it, and that page was all junk anyway.
