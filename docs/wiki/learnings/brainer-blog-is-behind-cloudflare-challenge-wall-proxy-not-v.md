---
type: Learning
title: Brainer blog is behind Cloudflare challenge wall; proxy not viable
description: blog.productsear.ch sits behind Brainer's own Cloudflare zone (not under our control) and serves managed challenges to any non-browser fetcher — curl returns 40
tags: [blog, brainer, cloudflare, seo]
timestamp: "2026-12-14T08:36:39.508Z"
---

# Brainer blog is behind Cloudflare challenge wall; proxy not viable

blog.productsear.ch sits behind Brainer's own Cloudflare zone (not under our control) and serves managed challenges to any non-browser fetcher — curl returns 403. This kills server-side reverse-proxying it into the SvelteKit app and likely blocks AI crawlers (GPTBot, ClaudeBot, PerplexityBot), which matters since robots.txt explicitly courts them.
