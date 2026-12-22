---
type: Learning
title: Search API hardcodes pageSize=20
description: `/api/search` always returns 20 results regardless of query params — to review top-30, fetch pages 1 and 2 and merge. Any eval harness must account for this.
tags: [search, api]
timestamp: "2026-12-13T21:27:40.924Z"
---

# Search API hardcodes pageSize=20

`/api/search` always returns 20 results regardless of query params — to review top-30, fetch pages 1 and 2 and merge. Any eval harness must account for this.
