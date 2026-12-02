---
type: Rule
title: Refuse to ship empty pipeline outputs; revert status instead
description: "Never email/notify on empty content: the finalize step must guard against empty articles and revert the post to `shortlist` (or prior status) rather than sendin"
tags: [pipeline, notifications]
timestamp: "2026-12-02T15:25:55.022Z"
---

# Refuse to ship empty pipeline outputs; revert status instead

Never email/notify on empty content: the finalize step must guard against empty articles and revert the post to `shortlist` (or prior status) rather than sending a hollow 'draft ready' email. Evidence: pipeline emailed 'draft ready' with zero tab content when JSON mode failed.
