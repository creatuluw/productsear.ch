---
type: Learning
title: Brainer edge blocks non-browser user agents with 403
description: "Testing showed Brainer's Cloudflare filter is UA-based: GPTBot, Googlebot, and PerplexityBot user agents get 403, while a plain Chrome UA gets 200. A reverse pr"
tags: [brainer, crawlers, seo]
timestamp: "2026-12-14T08:45:59.354Z"
---

# Brainer edge blocks non-browser user agents with 403

Testing showed Brainer's Cloudflare filter is UA-based: GPTBot, Googlebot, and PerplexityBot user agents get 403, while a plain Chrome UA gets 200. A reverse proxy forwarding a browser UA would work today but is fragile — it breaks silently if Brainer tightens bot detection, serving challenge pages to Googlebot. Verified Googlebot likely still passes, but AI answer-engine bots may not; open question to raise with Brainer.
