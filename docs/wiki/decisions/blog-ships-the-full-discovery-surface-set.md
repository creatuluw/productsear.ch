---
type: Decision
title: Blog ships the full discovery surface set
description: "Settled (Q10): the `/blog` surface ships with a complete discovery set rather than a minimal one — `/blog/feed.xml` (RSS), sitemap and `llms.txt` entries, per-p"
tags: [blog, seo, discovery, architecture]
timestamp: "2026-12-22T11:10:25.461Z"
---

# Blog ships the full discovery surface set

Settled (Q10): the `/blog` surface ships with a complete discovery set rather than a minimal one — `/blog/feed.xml` (RSS), sitemap and `llms.txt` entries, per-post JSON-LD, a `?view=llm` markdown twin of each post, and post cover images used as `og:image` with a fallback to the site-default image when a post has no cover.

This treats blog posts as first-class discoverable content for both crawlers and LLM agents, matching how listings are already exposed. The `?view=llm` twin and `llms.txt` in particular are the pair that make posts consumable by agents without HTML parsing.

Implication for implementation: any new post only needs front-matter markdown — the feed, sitemap/llms.txt entries, JSON-LD, and og:image fallback should be generated, not hand-maintained per post.
