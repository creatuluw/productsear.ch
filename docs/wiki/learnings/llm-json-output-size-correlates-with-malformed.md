---
type: Learning
title: LLM JSON output size correlates with malformed payload rate
description: Provider flakiness (z.ai/gateway) hits long JSON-mode outputs hardest. Shrinking JSON output (shorter per-candidate reasons) reduced malformed payloads. The fun
tags: [llm, robustness, json]
timestamp: "2026-12-02T12:51:20.239Z"
---

# LLM JSON output size correlates with malformed payload rate

Provider flakiness (z.ai/gateway) hits long JSON-mode outputs hardest. Shrinking JSON output (shorter per-candidate reasons) reduced malformed payloads. The funnel degrades through JSON mode → tolerant plain-text fallback → ranking-order last resort, and a strict regex parser can parse 0 lines if the model's fallback format doesn't match — parsers on LLM plain-text output must be tolerant.
