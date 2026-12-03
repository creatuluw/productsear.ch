---
type: Learning
title: Search logging gated on results and debounce
description: The admin search logging (`logSearch` in the API route) now only writes a `search_logs` row when `total > 0` — zero-result queries and API errors are excluded f
tags: [search, analytics]
timestamp: "2026-12-03T08:05:46.451Z"
---

# Search logging gated on results and debounce

The admin search logging (`logSearch` in the API route) now only writes a `search_logs` row when `total > 0` — zero-result queries and API errors are excluded from `/admin/searches`. Client-side search is debounced at 500ms and requires a minimum 3-character query before firing.
