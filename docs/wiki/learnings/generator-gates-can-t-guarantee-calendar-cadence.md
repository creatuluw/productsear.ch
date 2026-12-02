---
type: Learning
title: Generator gates can't guarantee calendar cadence — rotation must cooperate
description: "A generator-level gate (the Walk pattern) alone can't make an item appear at a calendar boundary: `pulse` is slot 0 in `DEFAULT_TYPE_ORDER`, so with 10 types a "
tags: [feed, rotation]
timestamp: "2026-11-25T09:38:49.525Z"
---

# Generator gates can't guarantee calendar cadence — rotation must cooperate

A generator-level gate (the Walk pattern) alone can't make an item appear at a calendar boundary: `pulse` is slot 0 in `DEFAULT_TYPE_ORDER`, so with 10 types a daily draw hands it a slot only every ~10 days, missing the first-week window ~30% of the time. The fix was a month-opener preference in both `nextDueInfo()` and `drawNext()` in `src/lib/server/feed/rotation.ts` that leads the eligible draw with the gated item ahead of the cursor.
