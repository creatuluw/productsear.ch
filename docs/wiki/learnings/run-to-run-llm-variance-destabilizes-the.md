---
type: Learning
title: Run-to-run LLM variance destabilizes the selection gate
description: "Judgment scores on the same candidate pool fluctuate significantly across runs (one run: 4 picks at 9/9/8/8; another: only 2 above 6/10). The verdict-union acro"
tags: [pipeline, llm-variance, gate]
timestamp: "2026-12-02T17:00:11.782Z"
---

# Run-to-run LLM variance destabilizes the selection gate

Judgment scores on the same candidate pool fluctuate significantly across runs (one run: 4 picks at 9/9/8/8; another: only 2 above 6/10). The verdict-union across passes stabilizes the gate *within* a run, but across runs the gate still reflects genuine judgment variance. Repeated `valid=false` on the same topic is honest signal that the corpus is thin, not necessarily a pipeline bug.
