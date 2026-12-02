---
type: Learning
title: LLM-output robustness layers in analyst parsing
description: "Analyst LLM responses are normalized defensively: verdict-vocabulary bucketing ("rejected"/"top pick"/"backup"), 0–1 vs 0–10 fit-scale normalization, ordinal-id"
tags: [llm, parsing, robustness]
timestamp: "2026-12-02T15:49:44.150Z"
---

# LLM-output robustness layers in analyst parsing

Analyst LLM responses are normalized defensively: verdict-vocabulary bucketing ("rejected"/"top pick"/"backup"), 0–1 vs 0–10 fit-scale normalization, ordinal-id tolerance, and a cascade parse (JSON → plain-text → ranking order). Keeps model variance from losing pool candidates.
