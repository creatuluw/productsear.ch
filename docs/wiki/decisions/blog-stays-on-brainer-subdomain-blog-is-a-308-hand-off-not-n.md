---
type: Decision
title: Blog stays on Brainer subdomain; /blog is a 308 hand-off, not native pages
description: Context
tags: [blog, seo, brainer, redirects]
status: accepted
timestamp: "2026-12-14T08:45:07.881Z"
---

# Blog stays on Brainer subdomain; /blog is a 308 hand-off, not native pages

## Context

The blog lives at blog.productsear.ch as a **Brainer** app (CNAME → sites.brainer.one) behind Brainer's own Cloudflare. The user wants the blog integrated with the main site, with a nav item, and blog content counting toward productsear.ch's SEO footprint. Two plans were weighed:

- **Plan A (recommended)**: native `/blog` routes in SvelteKit, subdomain 301'd to `/blog` — full subdirectory SEO consolidation. Rejected for now: the user wants to keep authoring/hosting on Brainer.
- **Plan B (chosen)**: keep Brainer; hand off from the main app.

## The choice

**Plan B — implemented 2026-12-14 (commit a657636):**

- `hooks.server.ts`: **308** hand-off — `/blog` and `/blog/` → `https://blog.productsear.ch/`, `/blog/<slug>` → `https://blog.productsear.ch/blog/<slug>` (query-preserving, skipped when the request host already is the blog host). 308 per Brainer's own instruction so the subdomain stays the blog's canonical address.
- Nav: `blog` pill in the shared `surfaces` array (desktop + mobile decks), external absolute href.
- `llms.txt`: blog listed as a surface (cross-host is fine for llms.txt, unlike sitemap.xml — sitemaps can't list cross-host URLs, so the blog can't go in sitemap.xml).

## Consequences

- **SEO ceiling accepted**: the 308 tells search engines the canonical home is the subdomain — blog content is a separate property, NOT productsear.ch footprint. Plan A remains the upgrade path if footprint becomes the priority (the hand-off would just flip to a subdomain→`/blog` 301).
- Plan A work estimate stays small: repo already has sitemap.xml/llms.txt/nav/hooks patterns to extend; content-as-code module would live in-repo.
- If Brainer ever supports path mounting, revisit.

## Alternatives considered

- **Reverse proxy at `/blog` with spoofed browser UA**: Brainer's Cloudflare filter is UA-based (bot UAs get 403, browser UAs pass 200), so it would work today — rejected as fragile: breaks silently if Brainer tightens bot detection, and then Googlebot gets challenge pages through our proxy.
