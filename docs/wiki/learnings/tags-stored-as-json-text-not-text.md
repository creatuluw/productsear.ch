---
type: Learning
title: "Tags stored as JSON-text, not text[]"
description: "In the items DB, `tags` is a TEXT column containing a JSON array (e.g. `["data analytics"]`), so it must be parsed via `::jsonb` (or `jsonb_array_elements_text`"
tags: [db, tags]
timestamp: "2026-12-02T16:14:09.706Z"
---

# Tags stored as JSON-text, not text[]

In the items DB, `tags` is a TEXT column containing a JSON array (e.g. `["data analytics"]`), so it must be parsed via `::jsonb` (or `jsonb_array_elements_text`) when used in SQL joins/recall queries. Contrast: `resolve_posts.article_tags` is a native `text[]`.
