---
type: Learning
title: Production skills live on mounted volume
description: "Production deploys now mount volume `productsear.ch-volume` at `/skills` with `SKILLS_DIR=/skills`, containing 4 files: `te9-writing/SKILL.md`, `my-writing-styl"
tags: [devops, writing-skills]
timestamp: "2026-12-02T13:59:54.959Z"
---

# Production skills live on mounted volume

Production deploys now mount volume `productsear.ch-volume` at `/skills` with `SKILLS_DIR=/skills`, containing 4 files: `te9-writing/SKILL.md`, `my-writing-style.md`, `references/anti-slop.md`, `unslop/SKILL.md`. Folder uploads to the volume time out; upload individual files the pipeline actually reads instead.
