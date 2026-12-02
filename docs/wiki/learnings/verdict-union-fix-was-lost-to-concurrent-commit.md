---
type: Learning
title: Verdict-union fix was lost to concurrent commit
description: A parallel session's search-upgrade commit overwrote the verdict-union fix in pipeline.ts (their rerank work touched the same resolve stage). The union (a candi
tags: [pipeline, concurrency]
timestamp: "2026-12-02T17:00:11.726Z"
---

# Verdict-union fix was lost to concurrent commit

A parallel session's search-upgrade commit overwrote the verdict-union fix in pipeline.ts (their rerank work touched the same resolve stage). The union (a candidate clearing the score bar in either analysis pass counts) had to be re-applied on top of their version. When sessions interleave on pipeline.ts, re-check that stage-specific fixes survived before trusting a re-run.
