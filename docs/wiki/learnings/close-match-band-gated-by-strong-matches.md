---
type: Learning
title: Close-match band structurally gated by strong matches
description: The close-matches tier only renders when at least one strong match exists, so gibberish queries can never surface close-band results (verified 0/0 in prod). Any
tags: [search, invariant]
resource: src/lib/server/search.ts
timestamp: "2026-12-14T07:33:37.379Z"
---

# Close-match band structurally gated by strong matches

The close-matches tier only renders when at least one strong match exists, so gibberish queries can never surface close-band results (verified 0/0 in prod). Re-verified 2026-12-14 against `src/lib/server/search.ts`: the gate is `hasStrong = best raw score ≥ RELEVANCE_FLOOR`, applies at the default floor only (resolve's wider recall gets no band), and the noise gate empties nonsense queries before the band is even computed. Any future change to the gate must preserve this invariant: noise alone must not populate the close band.

Nuance to know: `hasStrong` is keyed to the **raw floor**, not the anchor-calibrated gate — a query whose hits clear 0.45 but fail the calibrated margin (score − baseline < 0.10) renders an empty strong list with the close band still visible. That is by design (the band is the pre-calibration evidence tier), but don't "fix" it by keying the band to the margin.
