---
type: Entity
title: Admin database explorer
description: `/admin/database` (commit `fd618e0`) adds a nav item with a dropdown of all `te9_dev` tables (validated against `information_schema`), showing a paginated table
tags: [admin, frontend]
timestamp: "2026-12-03T07:47:45.796Z"
---

# Admin database explorer

`/admin/database` (commit `fd618e0`) adds a nav item with a dropdown of all `te9_dev` tables (validated against `information_schema`), showing a paginated table (25 rows/page) with column name+type headers, truncated cells with tooltips, em dash for NULL, and prev/next pagination.
