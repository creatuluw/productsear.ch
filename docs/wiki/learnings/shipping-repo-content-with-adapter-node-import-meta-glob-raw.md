---
type: Learning
title: "Shipping repo content with adapter-node: import.meta.glob raw, not fs"
description: "**Discovered 2026-12-22 while building the native blog:**"
tags: [adapter-node, vite, glob-raw, content, sveltekit]
timestamp: "2026-12-22T12:02:55.710Z"
---

# Shipping repo content with adapter-node: import.meta.glob raw, not fs

**Discovered 2026-12-22 while building the native blog:**

adapter-node does NOT copy arbitrary repo directories (like `src/content/`) into `build/` — only `static/` becomes `build/client`. Two safe ways to ship content files:

1. `import.meta.glob('../../content/blog/posts/*.md', { query: '?raw', import: 'default', eager: true })` in a server module — Vite bundles the file contents into the server output. Used by `src/lib/server/blog.ts` and `blog-skill.ts`.
2. Runtime `fs` reads from `process.cwd()` (like `src/lib/server/og.ts` does for `static/` assets) — works for `static/` only.

Do NOT read `src/content/**` with fs at runtime in production: the directory doesn't exist in the deployed build.

Also: SvelteKit's default trailing-slash behavior 308-redirects `/blog/skill/` → `/blog/skill`; the published URL `/blog/skill/` required `export const trailingSlash = 'always'` on the endpoint.
