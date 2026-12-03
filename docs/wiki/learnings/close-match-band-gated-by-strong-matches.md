---
type: Learning
title: Close-match band structurally gated by strong matches
description: The close-matches tier only renders when at least one strong match exists, so gibberish queries can never surface close-band results (verified 0/0 in prod). Any
tags: [search, invariant]
timestamp: "2026-12-02T16:21:58.043Z"
---

# Close-match band structurally gated by strong matches

The close-matches tier only renders when at least one strong match exists, so gibberish queries can never surface close-band results (verified 0/0 in prod). Any future change to the gate must preserve this invariant: noise alone must not populate the close band.
