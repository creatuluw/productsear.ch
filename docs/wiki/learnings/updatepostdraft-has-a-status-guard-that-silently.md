---
type: Learning
title: updatePostDraft has a status guard that silently no-ops
description: `updatePostDraft` only merges when the post status is `drafting` or `draft` (WHERE clause). A post still in `shortlist` causes drafted tabs to be silently dropp
tags: [db, drafting]
timestamp: "2026-12-02T15:25:54.930Z"
---

# updatePostDraft has a status guard that silently no-ops

`updatePostDraft` only merges when the post status is `drafting` or `draft` (WHERE clause). A post still in `shortlist` causes drafted tabs to be silently dropped with no error. Reset status to `drafting` before calling, or relax the guard.
