---
type: Decision
title: "Blog posts are repo markdown, bundled at build time"
description: "**Settled in Q3, recorded as [ADR 0002](../../adr/0002-blog-posts-are-repo-markdown.md).** Blog posts live as markdown files in the repository and are read/bund"
tags: [decision, blog, content-model]
timestamp: "2026-12-22T10:53:54.667Z"
---

# Blog posts are repo markdown, bundled at build time

**Settled in Q3, recorded as [ADR 0002](../../adr/0002-blog-posts-are-repo-markdown.md).** Blog posts live as markdown files in the repository and are read/bundled at build time, rather than being fetched from an external CMS or runtime database.

`CONTEXT.md` now carries a **Blog post** glossary entry tied to this model. Consequences: post content is versioned with code, editable by an agent or the maintainer, and any content schema decision (frontmatter fields) becomes a build-time contract rather than an API contract.
