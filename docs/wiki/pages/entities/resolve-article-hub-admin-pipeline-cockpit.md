---
type: Entity
title: /resolve article hub and /admin/resolve pipeline cockpit
description: `/resolve` is a soft-launched article hub (hidden from nav but present in sitemap and llms.txt) showing the demo article with 4 tabs, collection tags, and a sug
tags: [resolve, pipeline, content, admin]
timestamp: "2026-12-03T08:32:18.524Z"
---

# /resolve article hub and /admin/resolve pipeline cockpit

`/resolve` is a soft-launched article hub (hidden from nav but present in sitemap and llms.txt) showing the demo article with 4 tabs, collection tags, and a suggestion webform. `/admin/resolve` is the tabbed ops cockpit (Review / Drafts / Scheduled / Published / Suggestions) with a **Public toggle** in the header that flips resolve into the site nav for everyone.

The content pipeline flows: ballot → choice → selection → draft → approve → publish (Mondays). Selection uses frame-first tooling-focused queries via the public API plus **tag-anchored recall** (pulling corpus items text search misses), LLM analysis normalizes vocabulary/scale and applies a 4-rung shrink ladder. A **validity gate** requires ≥4 corpus items scoring >6/10 fit and honestly blocks drafting otherwise; an empty-article guard prevents draft-ready emails without real content.

Ops scripts are committed at the repo root: `resolve-trigger-ballot.ts`, `resolve-resend-ballot.ts`, `resolve-regen-ballot.ts`, `resolve-rerun-selection.ts`, `resolve-draft-watch.ts`. Drafting pulls from the `te9-writing` + `unslop` skills volume.
