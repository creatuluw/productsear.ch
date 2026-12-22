---
type: Learning
title: Blog subdomain is an empty Brainer-built site behind someone else's Cloudflare
description: `blog.productsear.ch` is a CNAME to `sites.brainer.one` — a site built on the B.R.A.I.N.E.R. AI site-builder, fronted by Brainer's own Cloudflare-for-SaaS edge 
tags: [dns, blog, seo, infrastructure]
timestamp: "2026-12-14T08:31:58.251Z"
---

# Blog subdomain is an empty Brainer-built site behind someone else's Cloudflare

`blog.productsear.ch` is a CNAME to `sites.brainer.one` — a site built on the B.R.A.I.N.E.R. AI site-builder, fronted by Brainer's own Cloudflare-for-SaaS edge that serves bot challenges to curl/automated clients. Real browsers pass the challenge automatically.

The blog has **zero articles** ("No articles yet") — it's just a landing page with a task-search widget and links back to the main site. Nothing to migrate; a native SvelteKit `/blog` rebuild plus a 301 from the subdomain is clean.

Nameservers are GoDaddy (`domaincontrol.com`), NOT Cloudflare — so we cannot create Cloudflare redirect rules for the subdomain; instead repoint the DNS record and terminate it on the Railway app for 301s.
