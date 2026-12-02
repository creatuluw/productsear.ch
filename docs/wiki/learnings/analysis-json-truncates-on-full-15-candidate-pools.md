---
type: Learning
title: Analysis JSON truncates on full 15-candidate pools
description: When the selection funnel's analysis stage receives the full 15-candidate pool, its JSON output can truncate mid-array ("Unexpected end of JSON input"), leaving
tags: [selection-funnel, json, bug]
timestamp: "2026-12-02T17:35:16.788Z"
---

# Analysis JSON truncates on full 15-candidate pools

When the selection funnel's analysis stage receives the full 15-candidate pool, its JSON output can truncate mid-array ("Unexpected end of JSON input"), leaving an empty verdict array. The cascade then silently falls through to search-ranking order, shipping poor-fit candidates (fit 8/7/6 essays instead of actual tools).

Fix: a shrink-retry ladder — retry with a shorter candidate pool so the JSON fits. Watch for empty verdict arrays as the truncation symptom.
