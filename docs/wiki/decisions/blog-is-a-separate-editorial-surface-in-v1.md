---
type: Decision
title: /blog is a separate editorial surface in v1
description: "For v1, `/blog` stays a standalone editorial surface: posts are **not** indexed by search or Ask, and they do **not** get homepage cards. This was settled expli"
tags: [blog, scope, v1, architecture, editorial]
timestamp: "2026-12-22T11:13:04.736Z"
---

# /blog is a separate editorial surface in v1

For v1, `/blog` stays a standalone editorial surface: posts are **not** indexed by search or Ask, and they do **not** get homepage cards. This was settled explicitly (Q11), so blog content is reachable only through the blog surface itself (index/route, plus the usual machine-readable outputs like sitemap, llms.txt, RSS), not through the product's search or home discovery.

Implication for future work: don't wire blog posts into search/Ask indexing or homepage feeds without revisiting this decision — it's a scoped choice for v1, not a technical limitation.

Related but **not yet settled**: visibility of future-dated posts (Q12). The proposed rule is that a post is public only when `published !== false` and `date <= now`, evaluated at request time (no redeploy needed), with `published: false` as the sole explicit draft switch. That still needs sign-off before it counts as a rule.
