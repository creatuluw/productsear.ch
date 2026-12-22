---
type: Decision
title: "Plan A: retire Brainer, native /blog in SvelteKit (pending user approval)"
description: "Recommendation to make the blog real SvelteKit pages (/blog, /blog/[slug]) on productsear.ch for consolidated SEO — posts in sitemap.xml, llms.txt, canonical ta"
tags: [blog, seo, sveltekit, railway, architecture]
timestamp: "2026-12-14T08:36:39.635Z"
---

# Plan A: retire Brainer, native /blog in SvelteKit (pending user approval)

Recommendation to make the blog real SvelteKit pages (/blog, /blog/[slug]) on productsear.ch for consolidated SEO — posts in sitemap.xml, llms.txt, canonical tags. blog.productsear.ch would 301 to productsear.ch/blog via GoDaddy CNAME repoint + Railway custom domain + host-based redirect in hooks.server.ts. Chosen over keeping Brainer as a separate subdomain property (split link signals, crawler limits). Not yet executed — awaiting user go-ahead.
