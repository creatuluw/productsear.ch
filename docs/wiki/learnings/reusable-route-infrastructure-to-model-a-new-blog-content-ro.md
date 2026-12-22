---
type: Learning
title: Reusable route infrastructure to model a new /blog content route on
description: "Before writing any blog code, note the building blocks the app already has: the `?view=llm` LLM-twin pattern, sitemap and RSS builders, design tokens, and the `"
tags: [blog, architecture, reuse]
timestamp: "2026-12-22T10:29:39.932Z"
---

# Reusable route infrastructure to model a new /blog content route on

Before writing any blog code, note the building blocks the app already has: the `?view=llm` LLM-twin pattern, sitemap and RSS builders, design tokens, and the `JsonLd` component — all directly reusable for a blog index and post pages. `marked` is already installed, but there is **no** frontmatter or markdown-file tooling yet, so the content pipeline (loader + frontmatter parsing) is the genuinely new piece of work.
