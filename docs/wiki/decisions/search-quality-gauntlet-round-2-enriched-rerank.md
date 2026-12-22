---
type: Decision
title: "Search quality gauntlet round 2: enriched rerank docs, noise gate, corpus gap-fill, search_events logging"
description: Context
status: accepted
timestamp: "2026-12-13T22:55:29.861Z"
---

# Search quality gauntlet round 2: enriched rerank docs, noise gate, corpus gap-fill, search_events logging

## Context

A 150-query quality gauntlet (3 user intents × 50, all top-30 results hand-judged on a 2/1/0 rubric, plus DB-side recall audits) measured baseline: weighted rel@30 = 0.380, P@5 = 0.460, 101/150 failed queries, 2/6 gibberish queries surfacing results. Diagnosis: (1) rerank-3-lite judged on title+purpose only — the populated when_to_use/how_to_use/relevance/category analysis fields never reached it; (2) rerank-3-lite's noise ceiling (~0.51) sits above the 0.45 floor calibrated for rerank-2.5; (3) corpus gaps — canonical tools for whole categories (password managers, Axum, Prisma, Meilisearch, Cal.com, Chatwoot, Photopea, Lighthouse, Infracost…) absent from the 5,120-bookmark corpus; (4) 12 duplicate-URL bookmarks.

## Choice (commit cb8c909)

1. **rerankText enriched** with category, when_to_use, how_to_use, relevance (code-only, no re-embed).
2. **Noise gate**: nearest-neighbor cosine distance ≥ 0.62 AND best rerank score < 0.52 → empty page. Floor left at 0.45 (raising it measured as a bad trade: −14% good results for −50% junk).
3. **search_events** table: every query persists matched results + metrics (logSearchEvent in /api/search + homepage llm view) for future sharpening.
4. **Corpus gap-fill**: scripts/gauntlet-gapfill.ts inserts 67 canonical listings with retrieval-optimized analysis text ("alternative to X", use cases, when-to-use); embedded via scripts/embed-bookmarks.ts.
5. **Deduped** 12 duplicate-URL bookmarks.

## Measured impact (150/150 re-judged after deploy)

- P@5 overall **0.460 → 0.587** (+27%); alternatives P@5 0.488 → 0.632; problem-solving 0.456 → 0.584.
- Failed queries 101 → 90; nDCG@30 0.858 → 0.908; noise surfaced 2/6 → **0/6**.
- 30+ previously-failing gap queries now surface the canonical tool at #1 (Axum, Prisma, Meilisearch, Cal.com, Chatwoot, Penpot, Photopea, Infracost, Renovate, Lighthouse, Squoosh, PaddleOCR, Lychee, dupeGuru, OpenRefine, JSON Diff, Advanced Renamer, release-please, Clinic.js, pgBackRest, MinIO, SigNoz, NATS/RabbitMQ, Unleash, Yjs, Pyodide, WXT, Uppy, cron-job.org, Mollie, OpenRouter…).
- rel@30 improved less (0.380 → 0.405): positions 6–30 still carry organic AI-agent-gravity noise — residual work is corpus breadth + threshold tuning, not rerank doc content.

## Consequences

- Any future rerank-model or rerankText change must re-run scripts/calibrate-floor.ts AND re-derive the noise-gate thresholds from judged data.
- Cross-page pagination can repeat/drop items (each page reruns rerank independently; Voyage scores drift slightly) — fix by caching the pool per query, noted as follow-up.
- Gap-fill categories with remaining misses (webflow builders, figma→code editors like Windsurf/Cline/aider, live streaming, state-management libs, message-queue Rust clients) need more listings, not ranking changes.

