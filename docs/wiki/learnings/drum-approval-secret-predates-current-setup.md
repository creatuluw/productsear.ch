---
type: Learning
title: DRUM_APPROVAL_SECRET predates current setup
description: `DRUM_APPROVAL_SECRET` already exists in the productsear.ch service from the earlier 'Drum' era; its stale value is what breaks ballot email links. It must be e
tags: [railway, env-vars]
timestamp: "2026-12-02T13:50:38.021Z"
---

# DRUM_APPROVAL_SECRET predates current setup

`DRUM_APPROVAL_SECRET` already exists in the productsear.ch service from the earlier 'Drum' era; its stale value is what breaks ballot email links. It must be edited in place rather than created as a new variable.
