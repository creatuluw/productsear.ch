---
type: Rule
title: Use scrollHeight-based auto-grow for expanding inputs
description: "When a text field must grow with content: swap `<input>` for `<textarea>`, set height from `scrollHeight` on every `input` and `focus` event, cap height (e.g. 2"
tags: [frontend, pattern]
timestamp: "2026-12-03T08:18:55.294Z"
---

# Use scrollHeight-based auto-grow for expanding inputs

When a text field must grow with content: swap `<input>` for `<textarea>`, set height from `scrollHeight` on every `input` and `focus` event, cap height (e.g. 20rem) with `overflow-y-auto` for late scrollbar, and add `resize-none`. Evidence: applied to the main search field (commit 11db555).
