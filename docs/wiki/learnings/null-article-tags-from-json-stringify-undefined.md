---
type: Learning
title: NULL article_tags from JSON.stringify(undefined)
description: "Crash root cause: passing `JSON.stringify(undefined)` into an `array_agg` over an empty set yields NULL `article_tags`. Fixed with a COALESCE fallback. When agg"
tags: [sql, gotcha]
timestamp: "2026-12-02T16:14:09.751Z"
---

# NULL article_tags from JSON.stringify(undefined)

Crash root cause: passing `JSON.stringify(undefined)` into an `array_agg` over an empty set yields NULL `article_tags`. Fixed with a COALESCE fallback. When aggregating tags over possibly-empty sets, always COALESCE the aggregate result.
