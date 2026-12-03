---
type: Learning
title: Search input is a self-growing textarea
description: The main search field is a `<textarea>` styled to look like an input. Auto-grow works via a `autoGrow` function recalculating height from `scrollHeight` on ever
tags: [frontend, search]
timestamp: "2026-12-03T08:18:55.261Z"
---

# Search input is a self-growing textarea

The main search field is a `<textarea>` styled to look like an input. Auto-grow works via a `autoGrow` function recalculating height from `scrollHeight` on every keystroke/focus; a scrollbar appears only past ~10 rows via `max-height: 20rem` + `overflow-y-auto`, and `resize-none` prevents manual dragging.
