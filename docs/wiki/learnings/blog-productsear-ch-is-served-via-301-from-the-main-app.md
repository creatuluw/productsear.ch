---
type: Learning
title: blog.productsear.ch is served via 301 from the main app
description: "Rather than a separate deployment, the app's `hooks.server.ts` handles the blog subdomain with a 301 redirect to `productsear.ch/blog` (replacing Brainer's 308)"
tags: [blog, dns, routing]
timestamp: "2026-12-22T12:04:07.773Z"
---

# blog.productsear.ch is served via 301 from the main app

Rather than a separate deployment, the app's `hooks.server.ts` handles the blog subdomain with a 301 redirect to `productsear.ch/blog` (replacing Brainer's 308). DNS/CNAME still needs flipping on GoDaddy + Railway custom domain — the code side is ready.
