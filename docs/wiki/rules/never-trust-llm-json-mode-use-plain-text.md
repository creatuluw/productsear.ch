---
type: Rule
title: Never trust LLM JSON mode; use plain text for prose and normalize verdict vocabulary
description: "During the Nov/Dec provider degradation, JSON mode returned invalid, empty, or mis-keyed payloads for both providers. Always assume: (1) verdict words vary by r"
tags: [llm, pipeline, robustness]
timestamp: "2026-12-02T15:25:54.952Z"
---

# Never trust LLM JSON mode; use plain text for prose and normalize verdict vocabulary

During the Nov/Dec provider degradation, JSON mode returned invalid, empty, or mis-keyed payloads for both providers. Always assume: (1) verdict words vary by run ('rejected' appeared instead of 'alternate'/'dropped') — normalize vocabulary before mapping; (2) fit scores may arrive on 0–1 instead of 0–10 — rescale; (3) ids may be ordinals; (4) notes may be non-arrays; (5) fallbacks must cover ALL success paths, not only catch blocks. For prose generation (draft tabs) use plain-text prompts, JSON only in the analysis funnel.
