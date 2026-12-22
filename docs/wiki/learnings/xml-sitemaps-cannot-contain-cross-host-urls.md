---
type: Learning
title: XML sitemaps cannot contain cross-host URLs
description: The blog was deliberately omitted from the XML sitemap because sitemap URLs must live on the same host as the sitemap itself — cross-host entries like blog.prod
tags: [seo, blog]
timestamp: "2026-12-14T08:45:59.308Z"
---

# XML sitemaps cannot contain cross-host URLs

The blog was deliberately omitted from the XML sitemap because sitemap URLs must live on the same host as the sitemap itself — cross-host entries like blog.productsear.ch are invalid. AI-agent discovery is handled via llms.txt instead, which lists the blog as a surface. Use nav cross-links and in-content links to associate the subdomain blog with the main site for search engines.
