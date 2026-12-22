---
type: Learning
title: Duplicate listing URLs with query params occupied duplicate result slots
description: "The pool contained near-duplicate URLs differing only by query params/fragments (e.g. `openai/symphony` vs `openai/symphony?ref=dailydev`), which consumed two r"
tags: [search, dedupe]
timestamp: "2026-12-22T09:28:02.799Z"
---

# Duplicate listing URLs with query params occupied duplicate result slots

The pool contained near-duplicate URLs differing only by query params/fragments (e.g. `openai/symphony` vs `openai/symphony?ref=dailydev`), which consumed two result slots. Fixed in the same change by stripping `?#/ #` before dedupe and keeping the best-RRF occurrence. Always dedupe URLs in the candidate pool.
