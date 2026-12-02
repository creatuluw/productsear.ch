---
type: Learning
title: Local-signed ballot links fail in production (secret mismatch)
description: The ballot trigger script runs locally and signs action links with the local `DRUM_APPROVAL_SECRET`, but production verifies tokens with production's secret — c
tags: [railway, drum-approval, secrets]
timestamp: "2026-12-02T13:38:14.159Z"
---

# Local-signed ballot links fail in production (secret mismatch)

The ballot trigger script runs locally and signs action links with the local `DRUM_APPROVAL_SECRET`, but production verifies tokens with production's secret — clicks bounce as "invalid or expired link". Fix: set production's `DRUM_APPROVAL_SECRET` to match local (via Railway dashboard), then re-send.
