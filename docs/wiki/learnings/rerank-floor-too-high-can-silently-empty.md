---
type: Learning
title: Rerank floor too high can silently empty the candidate pool
description: During funnel probing, JSON-mode query derivation failed (z.ai malformed + gateway 503), leaving only the raw title query — whose rerank floor of 0.45 filtered 
tags: [resolve, search, robustness]
timestamp: "2026-12-02T12:51:20.178Z"
---

# Rerank floor too high can silently empty the candidate pool

During funnel probing, JSON-mode query derivation failed (z.ai malformed + gateway 503), leaving only the raw title query — whose rerank floor of 0.45 filtered the entire pool. Recall stages now use a floor of 0.2 so wide-net recall isn't killed by a single surviving weak query. Judgment strictness belongs in the LLM analysis stage, not the mechanical recall filter.
