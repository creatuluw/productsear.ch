---
type: System Overview
title: Overview
description: What this project contains and its structure.
timestamp: "2026-12-02T16:06:10.321Z"
---

# Overview

**productsear.ch** is a semantic bookmark search application. Users search a corpus of bookmarks using natural language; the app returns relevant bookmarks via **hybrid search** (pgvector cosine similarity over embeddings fused with PostgreSQL full-text `ts_rank` via [reciprocal rank fusion](./pages/concepts/hybrid-search-via-reciprocal-rank-fusion.md)), plus an **Ask** mode that streams a RAG-style answer grounded in the top results.

User-facing vocabulary (2026-11): the nav, homepage, and archive/collections headings all say **"listings"** — "corpus" and "archive" are internal terms only, and URLs remain `/archive`. The archetype roll-up was renamed from compendium to **collections** on 2026-11-06 (routes `/collections`, old paths redirect). See [the listings decision](./decisions/user-facing-vocabulary-is-listings-display-terms.md) and [the collections decision](./decisions/rename-compendium-to-collections-routes-moved-308.md).

## Tech stack

- **Frontend**: SvelteKit 2 + Svelte 5, Tailwind CSS v4. Visual design is the instrument-grade OKLCH token system (green-tinted neutrals, `#0021FF` accent, Hanken Grotesk + Martian Mono, dark theme via the `html.dark` class swap) — see [the instrument-grade ADR](./decisions/shift-visual-design-to-instrument-grade-precision.md); the founding agentos-sdk.dev adoption is historical.
- **Database**: PostgreSQL on Railway (`te9_dev` schema), with the `pgvector` extension. Embeddings are 1024-dimensional (Voyage `voyage-4-large`) after a migration from the original 384-dim OpenAI/HuggingFace model — see the [embedding-provider ADR](./decisions/embedding-provider-voyage-voyage-4-large-1024-dim.md).
- **Embeddings & reranking**: Voyage AI (`VOYAGE_API_KEY`). `src/lib/server/embeddings.ts` (embeddings) and `src/lib/server/rerank.ts` (cross-encoder rerank, default `rerank-3-lite`, with anchor-baseline calibration) — both raw `fetch`, no SDK. Reranking was added on top of RRF — see the [reranking ADR](./decisions/adopt-cross-encoder-reranking-voyage-rerank-2-5.md) and the [gauntlet rounds 2-3 ADR](./decisions/search-gauntlet-rounds-2-3-anchor-calibrated-gates.md).
- **Chat/RAG**: Vercel AI SDK v4 `streamText`. Chat provider is DeepSeek by default (OpenAI-compatible); `OPENAI_API_KEY` + `CHAT_BASE_URL` switch to OpenAI/OpenRouter.
- **Deployment**: Railway via `@sveltejs/adapter-node`. `npm start` runs `node build`.
- **Transactional email**: utobo (`UTOBO_*`) — used by the Drum approval and digest mails; see [the utobo decision](./decisions/set-up-utobo-as-transactional-email-sender.md).
- **Analytics**: Plausible, privacy-friendly pageviews; see [the Plausible decision](./decisions/use-plausible-for-privacy-friendly-site-analytics.md).

## Content surfaces

Besides search, the app has (or had) editorial surfaces, all gated by flags in `te9_dev.feed_settings`:

- **The Drum** (`src/lib/server/feed/`) — a corpus-narrated magazine feed of machine-drafted cards (11 item types, daily draw via GitHub Actions cron, email approval via utobo). **Fully deactivated on 2026-12-02** via the master switch + `disabled_manually` crons; data kept intact. See [the deactivation ADR](./decisions/the-drum-deactivated.md).
- **Resolve** (built, soft-launched with nav hidden) — a weekly problem-blog: a five-tab structured article machine-drafted end-to-end at `/resolve`. Pipeline: synopsis ballot email → three-stage selection funnel (LLM frame-first recall queries + case frame + analyst verdicts, validity gate ≥4 picks above 6/10 fit) → owner shortlist review → background drafting with skills shipped as Railway variables (`SKILL_*`, volume fallback) → email draft approval → Monday publish. Schema in `te9_dev.resolve_*` tables; code in `src/lib/server/resolve/`; spec at `docs/specs/resolve.md`; decisions under `decisions/resolve-*`.

## Project layout

Three top-level dirs hold runtime/scratch state: `.pi/` (coding-agent session state), `.work/` (task-tracker scratch), and `.agents/` (skill definitions). `docs/` holds the OKF knowledge wiki (`docs/wiki/`) and `docs/research_semantic_search/research_report.md`. The application source lives in `src/`: `src/lib/server/` for the search/RAG pipeline and the feed subsystem (`src/lib/server/feed/` — rotation, generators, approval, digest, OG cards), `src/routes/` for SvelteKit pages and API routes. `scripts/` holds the embedding backfill and SQL migrations. `.github/workflows/embed-new-bookmarks.yml` runs a daily cron to embed newly added bookmarks. See [architecture/file-tree](./architecture/file-tree.md) for the complete file map.

## Knowledge wiki

`docs/wiki/` is an [OKF](https://github.com/earendil-works/okf) bundle: `index.md` (navigation), this overview, `glossary.md`, `architecture/file-tree.md`, plus typed folders — `decisions/` (ADRs), `rules/`, `learnings/`, and `pages/` (split into `concepts/`, `entities/`, `artifacts/`). Each typed folder has its own `index.md`.
