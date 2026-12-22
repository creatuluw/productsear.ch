---
type: Rule
title: Text input overflow cap computed from line-height, not magic number
description: "For auto-growing text inputs, set `overflow-y: hidden` by default and derive the max-height cap from actual `line-height + padding` (here exactly 10 rows) insid"
tags: [css, frontend, textarea]
timestamp: "2026-12-03T10:43:29.587Z"
---

# Text input overflow cap computed from line-height, not magic number

For auto-growing text inputs, set `overflow-y: hidden` by default and derive the max-height cap from actual `line-height + padding` (here exactly 10 rows) inside `autoGrow()`, flipping to `auto` only when content exceeds the cap. Hardcoded max-heights (e.g. `max-height: 20rem`) cause phantom scrollbars when content is short.
