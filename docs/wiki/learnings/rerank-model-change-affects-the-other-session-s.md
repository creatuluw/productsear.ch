---
type: Learning
title: Rerank model change affects the other session's resolve stages
description: The `RERANK_MODEL` swap (rerank-3-lite) also feeds resolve-recall stages owned by the concurrent session. Calibration is believed compatible, but if their E2E v
tags: [search, coordination]
timestamp: "2026-12-02T16:21:58.162Z"
---

# Rerank model change affects the other session's resolve stages

The `RERANK_MODEL` swap (rerank-3-lite) also feeds resolve-recall stages owned by the concurrent session. Calibration is believed compatible, but if their E2E validates on scores, the model flip should be communicated — rerank model changes are cross-cutting, not search-only.
