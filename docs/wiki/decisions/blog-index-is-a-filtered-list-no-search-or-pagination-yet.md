---
type: Decision
title: "/blog index is a filtered list, no search or pagination yet"
description: "`/blog` renders a reverse-chronological list of published posts showing title, description, date, and tags, with client-side category and tag filters derived fr"
tags: [blog, routing, deferred]
timestamp: "2026-12-22T10:55:56.312Z"
---

# /blog index is a filtered list, no search or pagination yet

`/blog` renders a reverse-chronological list of published posts showing title, description, date, and tags, with client-side category and tag filters derived from post frontmatter, plus an empty state when filters match nothing (or nothing is published).

Deliberately excluded for now: search box, pagination, and featured post. This is a size-triggered deferral — revisit search/pagination once the archive passes roughly 20 posts, so the index doesn't grow machinery it can't yet justify.
