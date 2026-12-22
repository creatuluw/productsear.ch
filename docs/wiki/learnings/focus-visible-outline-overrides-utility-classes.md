---
type: Learning
title: Global focus-visible outline overrides utility classes
description: "`app.css` (~line 141) has a global rule `:where(...textarea...):focus-visible { outline: 2px solid var(--color-accent) }` that draws a full accent outline aroun"
tags: [css, focus, tailwind]
timestamp: "2026-12-03T10:48:48.728Z"
---

# Global focus-visible outline overrides utility classes

`app.css` (~line 141) has a global rule `:where(...textarea...):focus-visible { outline: 2px solid var(--color-accent) }` that draws a full accent outline around every textarea/button on focus. Because its specificity ties with Tailwind's `outline-none` and it appears later in source order, the global rule wins unless components explicitly add `focus-visible:outline-none`.
