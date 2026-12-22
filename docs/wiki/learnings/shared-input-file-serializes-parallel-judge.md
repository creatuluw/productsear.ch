---
type: Learning
title: Shared input file serializes parallel judge/task fan-out
description: Fan-out tasks that all read the same contract file got grouped and serialized by the same-file rule, turning a parallel judge run into ~1 hour of sequential wor
tags: [parallelism, gotcha]
timestamp: "2026-12-13T21:42:17.491Z"
---

# Shared input file serializes parallel judge/task fan-out

Fan-out tasks that all read the same contract file got grouped and serialized by the same-file rule, turning a parallel judge run into ~1 hour of sequential work. Fix: inline the rubric/contract in each task prompt so no file is shared, then 13 jobs ran concurrently.
