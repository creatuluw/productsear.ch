---
type: Learning
title: Heredocs truncate when writing variant bodies
description: "Large heredoc writes to `.variate/` variant bodies got mangled/truncated mid-content. Reliable pattern: write the body with the write tool, then concatenate wit"
tags: [variate, workaround]
timestamp: "2026-12-02T10:48:51.953Z"
---

# Heredocs truncate when writing variant bodies

Large heredoc writes to `.variate/` variant bodies got mangled/truncated mid-content. Reliable pattern: write the body with the write tool, then concatenate with the shared head portion.
