---
type: Rule
title: Commit with explicit pathspec when unrelated staged files exist
description: When the worktree holds staged files from earlier sessions (here, 69 wiki renames), always pass an explicit pathspec to `git commit` — a bare `git commit` swept
tags: [git, house-rule]
timestamp: "2026-11-25T09:38:49.613Z"
---

# Commit with explicit pathspec when unrelated staged files exist

When the worktree holds staged files from earlier sessions (here, 69 wiki renames), always pass an explicit pathspec to `git commit` — a bare `git commit` swept the pre-staged renames into the feature commit. Evidence: this turn's code commit accidentally bundled the pending wiki rename wave; only pure (100%-similarity) renames rode along, but intent was lost.
