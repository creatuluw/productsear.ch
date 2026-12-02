---
type: Learning
title: Empty-valid-JSON must trigger fallback cascade
description: The selection funnel only fell back when JSON parsing *threw*; a valid response with an empty `analysis` array produced 0 picks and 0 alternates while looking s
tags: [selection-funnel]
timestamp: "2026-12-02T15:25:54.982Z"
---

# Empty-valid-JSON must trigger fallback cascade

The selection funnel only fell back when JSON parsing *threw*; a valid response with an empty `analysis` array produced 0 picks and 0 alternates while looking successful. Treat empty verdict lists as a failure and cascade to ranking fallbacks.
