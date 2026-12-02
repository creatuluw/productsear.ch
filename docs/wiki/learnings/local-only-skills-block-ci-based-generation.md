---
type: Learning
title: Local-only skills block CI-based generation
description: "`te9-writing` (voice profile + deterministic `lint.mjs` linter requiring Node 20+) and `unslop` live only on `E:\skills.te9.dev\` — unreadable from GitHub Actio"
tags: [skills, ci, drum, pipeline]
timestamp: "2026-12-02T10:00:41.295Z"
---

# Local-only skills block CI-based generation

`te9-writing` (voice profile + deterministic `lint.mjs` linter requiring Node 20+) and `unslop` live only on `E:\skills.te9.dev\` — unreadable from GitHub Actions. The Drum's repo-obituaries feature was previously deferred for exactly this reason. Any LLM drafting pipeline must choose an execution home: local runner, committing/publishing skills, hybrid local-orchestration + CI drafting, or reusing the deactivated Drum infra (Railway cron) with hosted skill copies.
