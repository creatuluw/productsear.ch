---
type: Decision
title: "Blog post page v1 scope: mirror reference set, no ToC/related/comments"
description: "For `/blog/posts/[slug]`, the recommended v1 scope mirrors the reference post page: title, date, optional updated date, reading time, tag/category links back to"
tags: [blog, scope, post-page, v1]
timestamp: "2026-12-22T10:56:53.581Z"
---

# Blog post page v1 scope: mirror reference set, no ToC/related/comments

For `/blog/posts/[slug]`, the recommended v1 scope mirrors the reference post page: title, date, optional updated date, reading time, tag/category links back to the filtered index, cover image, and long-form prose with syntax-highlighted code blocks and copy buttons. Two app-required extras sit on top of the reference set: JSON-LD and the `?view=llm` raw-markdown twin.

Explicitly deferred from v1: table of contents, related posts, and comments. Surfaced as questionnaire item Q6 during the reference-mirroring spec pass; it is the proposed cut awaiting user sign-off, so any later request to add a post-page feature should be checked against this baseline rather than treated as a gap.
