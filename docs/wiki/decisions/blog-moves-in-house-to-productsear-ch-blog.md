---
type: Decision
title: Blog moves in-house to productsear.ch/blog
description: "productsear.ch takes back `/blog` from the empty Brainer subdomain instead of keeping it external. Posts are markdown in the repo (`src/content/blog/posts/`, YA"
timestamp: "2026-12-22T11:29:47.883Z"
---

# Blog moves in-house to productsear.ch/blog

productsear.ch takes back `/blog` from the empty Brainer subdomain instead of keeping it external. Posts are markdown in the repo (`src/content/blog/posts/`, YAML frontmatter, bundled at build), the Brainer 308 / external nav pill / `llms.txt` line are removed, and a `blog.productsear.ch` → `productsear.ch/blog` 301 lands the cutover immediately (GoDaddy CNAME + Railway custom domain). Resolve stays its own nav item.

Read surface: `/blog` index with category/tag filters (no search, no pagination) and `/blog/posts/[slug]` with reading time, highlighted code with copy buttons, and cover. Discovery is first-class: RSS, sitemap, `llms.txt`, JSON-LD, canonical/OG + cover `og:image`, and a `?view=llm` raw-markdown twin.

Decision and rationale live in CONTEXT.md and docs/adr/0003.
