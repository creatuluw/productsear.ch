---
type: Learning
title: Skills deploy via Railway variables, not volumes
description: Production (Railway service `productsear.ch` on plan te9.dev) has no volume support, so the skills voice pipeline reads skill contents from Railway environment 
tags: [railway, deploy, skills]
timestamp: "2026-12-02T13:40:34.877Z"
---

# Skills deploy via Railway variables, not volumes

Production (Railway service `productsear.ch` on plan te9.dev) has no volume support, so the skills voice pipeline reads skill contents from Railway environment variables instead: `SKILL_TE9_WRITING`, `SKILL_TE9_STYLE`, `SKILL_ANTISLOP`, `SKILL_UNSLOP`. Pipeline falls back to env vars when the volume path is unavailable.
