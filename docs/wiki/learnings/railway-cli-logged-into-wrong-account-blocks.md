---
type: Learning
title: Railway CLI logged into wrong account blocks volume setup
description: The local `railway` CLI is authenticated as the "Monstrous" account, not the creatuluw account that owns the productsear.ch project. Volume creation/mounting fo
tags: [railway, deploy]
timestamp: "2026-12-02T13:27:29.540Z"
---

# Railway CLI logged into wrong account blocks volume setup

The local `railway` CLI is authenticated as the "Monstrous" account, not the creatuluw account that owns the productsear.ch project. Volume creation/mounting for the drafting skills (SKILLS_DIR) fails silently until the user re-runs `railway login`.
