---
type: Rule
title: "Selection validity gate: ≥4 picks above 6/10 fit"
description: A resolve article is only valid if the pool produces **at least 4 picked items with fit score > 6/10**. One expansion round (6 queries, deeper pages, lower floo
tags: [resolve, selection, validity]
timestamp: "2026-12-02T15:49:43.963Z"
---

# Selection validity gate: ≥4 picks above 6/10 fit

A resolve article is only valid if the pool produces **at least 4 picked items with fit score > 6/10**. One expansion round (6 queries, deeper pages, lower floor) retries recall first. If still short: `valid=false`, drafting is blocked, admin shows an invalid badge with a re-run button. Evidence: reporting case live-run returned only 1 qualifying pick and was correctly blocked.
