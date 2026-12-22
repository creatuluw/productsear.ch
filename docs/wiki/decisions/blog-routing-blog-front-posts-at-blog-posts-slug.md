---
type: Decision
title: "Blog routing: /blog front, posts at /blog/posts/[slug]"
description: "The blog front page lives at `/blog`, and every individual post lives under `/blog/posts/<slug>` — the user asked for all post URLs to be nested under `/blog/po"
tags: [routing, blog, adr]
timestamp: "2026-12-22T10:51:09.385Z"
---

# Blog routing: /blog front, posts at /blog/posts/[slug]

The blog front page lives at `/blog`, and every individual post lives under `/blog/posts/<slug>` — the user asked for all post URLs to be nested under `/blog/posts/` rather than at the site root. Recorded in ADR 0001 and `CONTEXT.md`.

Treat this as fixed routing ground for anything built later: new post routes, links, sitemap entries, and feed URLs should follow the `/blog/posts/<slug>` shape.
