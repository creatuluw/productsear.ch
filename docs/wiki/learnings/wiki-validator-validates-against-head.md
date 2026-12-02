---
type: Learning
title: Wiki validator validates against HEAD, not the worktree
description: The wiki link validator flags links against the committed (HEAD) tree. After an uncommitted rename wave exists on disk, 'stale link' errors may be false alarms 
tags: [wiki, validation]
timestamp: "2026-11-25T09:38:49.659Z"
---

# Wiki validator validates against HEAD, not the worktree

The wiki link validator flags links against the committed (HEAD) tree. After an uncommitted rename wave exists on disk, 'stale link' errors may be false alarms — stage the pending renames first, then re-validate, and only then repair genuinely broken links. Also note: a substring check like `'/'+'docs/wiki/'` on repo-relative paths misses matches; filter on the correct prefix form.
