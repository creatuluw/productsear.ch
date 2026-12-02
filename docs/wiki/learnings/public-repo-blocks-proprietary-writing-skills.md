---
type: Learning
title: Public repo blocks committing proprietary te9-writing skill
description: The repo is **public**, and the `te9-writing` skill carries a Proprietary license containing the user's full personal style profile (`my-writing-style.md`). Com
tags: [skills, railway, licensing]
timestamp: "2026-12-02T10:04:53.769Z"
---

# Public repo blocks committing proprietary te9-writing skill

The repo is **public**, and the `te9-writing` skill carries a Proprietary license containing the user's full personal style profile (`my-writing-style.md`). Committing it would leak it permanently via git history, even if later removed. The `unslop` skill is MIT and safe to commit.

Deployment decision is skills-in-repo with processing in the Railway deployment, but packaging of `te9-writing` remains blocked pending the user's choice (commit anyway / split / inject via env-volume / private submodule).
