---
type: Learning
title: Covered-month guard uses signals.month on the last published pulse
description: "Idempotency of the monthly slot required a third gate: the last published Pulse's `signals.month` must differ from the label of the month being covered. Pending"
tags: [feed, pulse, data-migration]
timestamp: "2026-11-25T09:38:49.558Z"
---

# Covered-month guard uses signals.month on the last published pulse

Idempotency of the monthly slot required a third gate: the last published Pulse's `signals.month` must differ from the label of the month being covered. Pending drafts don't count, so a skipped/failed draw never burns the slot. This also handled the transition: November already had two '(November 2026)' editions from the old daily cadence, so both rows were labeled via `signals.month` to skip December and resume in January.
