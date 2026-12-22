---
type: Decision
title: Blog post frontmatter mirrors the reference schema
description: "Blog posts use the same frontmatter shape as the reference site: `title`, `description`, `date`, optional `updated`/`image`/`author`, plus `categories`, `tags`,"
tags: [blog, content-collection, frontmatter]
timestamp: "2026-12-22T10:55:56.160Z"
---

# Blog post frontmatter mirrors the reference schema

Blog posts use the same frontmatter shape as the reference site: `title`, `description`, `date`, optional `updated`/`image`/`author`, plus `categories`, `tags`, and `published`. Required fields stay minimal so new posts are cheap to author; `published` gates whether a post appears on the index.

Files live at `src/content/blog/posts/<slug>.md`, so the slug is the filename and the collection is scoped by directory rather than by a separate content config.
