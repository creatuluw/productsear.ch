---
type: Learning
title: Auto-grow must re-run on ?q= load and after clear
description: The hero textarea's height/overflow state is stale unless `autoGrow()` is explicitly re-invoked on a `?q=` page load and after clicking the × clear button — pre
tags: [frontend, textarea]
timestamp: "2026-12-03T10:43:29.642Z"
---

# Auto-grow must re-run on ?q= load and after clear

The hero textarea's height/overflow state is stale unless `autoGrow()` is explicitly re-invoked on a `?q=` page load and after clicking the × clear button — pre-filled or emptied content does not trigger the resize on its own.
