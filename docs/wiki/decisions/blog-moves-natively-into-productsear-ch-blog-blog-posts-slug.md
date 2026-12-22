---
type: Decision
title: "Blog moves natively into productsear.ch — /blog, /blog/posts/[slug], full cutover from Brainer"
description: "**Status:** Accepted (2026-12-22). Supersedes [Blog stays on Brainer subdomain](../decisions/blog-stays-on-brainer-subdomain-blog-is-a-308-hand-off-not-n.md) an"
tags: [blog, cutover, sveltekit, markdown, rss, llms]
status: accepted
timestamp: "2026-12-22T12:02:55.634Z"
---

# Blog moves natively into productsear.ch — /blog, /blog/posts/[slug], full cutover from Brainer

**Status:** Accepted (2026-12-22). Supersedes [Blog stays on Brainer subdomain](../decisions/blog-stays-on-brainer-subdomain-blog-is-a-308-hand-off-not-n.md) and completes [Plan A](../decisions/plan-a-retire-brainer-native-blog-in-sveltekit-pending-user-.md).

**What shipped:**
- Routes: `/blog` (index) + `/blog/posts/[slug]` (post) + `/blog/skill/` (pure-text writing skill) + `/blog/feed.xml` (RSS 2.0). No `/blog/[slug]` — the owner required all posts nested under `/blog/posts/`.
- Content: repo markdown with YAML frontmatter in `src/content/blog/posts/*.md`, bundled into the server build via `import.meta.glob(..., { query: '?raw', eager: true })` in `src/lib/server/blog.ts` — no runtime fs reads, safe with adapter-node. `gray-matter` parses frontmatter, `highlight.js` (server-side, via a dedicated `Marked` instance) highlights code.
- Visibility: public only when `published !== false && date <= now`, checked at request time (future dates self-schedule).
- Voice: every post written with the self-contained blog-writing skill (`src/content/blog/skill.md`, served at `/blog/skill/`), embedding the `writing-like-patrick` / toepy voice rules.
- Covers: phygital-generated at authoring time (FLUX, 16:9, no baked-in text), committed under `static/blog/posts/`.
- Cutover: Brainer 308 replaced by a blog-host 301 → `productsear.ch/blog`; nav pill now points at `/blog`; llms.txt and sitemap list the blog; all legacy blog-subdomain references removed.
- Seed post: `stop-collecting-tools-start-building.md`.

**Evidence:** ADRs 0001-0003 in `docs/adr/`, dossier `.monster/grill-with-docs/2026-12-22-native-blog.html`, grill session Q1-Q15.
