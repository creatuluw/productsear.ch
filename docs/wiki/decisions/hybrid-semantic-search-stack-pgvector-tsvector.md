---
type: Decision
title: "Hybrid semantic search stack: pgvector + tsvector with RRF fusion"
description: "**Context.** The founding search-stack decision: pgvector + tsvector fused with RRF in one SQL query. Since evolved — Voyage embeddings, cross-encoder rerank with relevance floor + close-match band, per-side top-k fusion with OR-folded lexemes; Ask/RAG removed."
tags: [search, rag, architecture, stack, pgvector, postgres]
resource: src/lib/server/search.ts
status: accepted
timestamp: "2026-12-13T21:19:19.548Z"
---

# Hybrid semantic search stack: pgvector + tsvector with RRF fusion

## Context
productsear.ch needs semantic search and RAG ("ask") over ~2,270 existing bookmarks that already live in Postgres (bookmarks, content, and bookmark_analysis tables). The question was what stack to build the search/RAG layer on.

## Choice
- **SvelteKit 2 + adapter-node + TypeScript strict + Tailwind 4** as the app/runtime shell.
- **Drizzle ORM** for read models (bookmarks / content / analysis).
- **pgvector + native Postgres `tsvector`** in the existing Postgres (Railway) — no separate vector DB, no ParadeDB extension. pgvector's HNSW index for cosine similarity; GIN index for full-text.
- **Hybrid ranking via Reciprocal Rank Fusion (RRF)** — one SQL query fuses cosine rank + `ts_rank` rank without score normalization.
- **One searchable text blob** (title + tags + excerpt + `bookmark_analysis.purpose/how_to_use/relevance` + content snippet) feeds *both* the embedding and the tsvector, so semantic and keyword signals cover identical ground.
- **OpenAI `text-embedding-3-small` (1536-dim)** for embeddings, **`gpt-4o-mini`** for RAG, streamed via the **Vercel `ai` SDK**.

## The stack as it stands (2026-12 — verified against `src/lib/server/search.ts`)

The Postgres-only architecture above held; three layers evolved on top of it (each with its own ADR):

- **Embeddings**: Voyage `voyage-4-large` at **1024 dims** ([the Voyage ADR](embedding-provider-voyage-voyage-4-large-1024-dim.md)) — the OpenAI 1536-dim choice was superseded on 2026-07-04.
- **Cross-encoder rerank on top of RRF**: the fused RRF list is only a *candidate pool* (`RERANK_POOL = 100`, env-overridable — 50 originally); Voyage `rerank-3-lite` re-scores every candidate (page content + analysis fields included, first 4000 chars), a **calibrated relevance floor (0.45)** decides what is a match — `total` counts only entries that cleared the floor — and strong matches must additionally beat the query's **anchor-measured noise baseline** by ≥ 0.10 (three frozen off-topic anchors ride every rerank request; [the gauntlet rounds 2-3 ADR](search-gauntlet-rounds-2-3-anchor-calibrated-gates.md)). A **close-match band** `[0.36, 0.45)` surfaces labeled runners-up under the strong results, but only when at least one strong match exists, so nonsense queries can never surface anything. Pages 2+ slice a **cached ranked pool** (60s TTL) so pagination can't reshuffle results. See [the reranking ADR](adopt-cross-encoder-reranking-voyage-rerank-2-5.md) and [the search-upgrade ADR](search-upgrade-rerank-3-lite-close-match-rrf.md).
- **Per-side top-k fusion with OR-folded lexemes**: the lexical half no longer ranks the whole corpus with `ts_rank` (empty halves ranked everything 0 and tie-breaks promoted junk into the pool). Each side contributes its own **top-100** (`SIDE_K`), `plainto_tsquery` lexemes are **OR-folded** (`&` → `|`) so sentence queries still match, and the two lists are fused with a **FULL OUTER JOIN** — a doc found by only one side earns only that side's RRF contribution (k = 60).
- **Resilience**: if the rerank call fails, search falls back to RRF order (`poolLimited` flagged) rather than erroring; the relevance floor is overridable per call (the Resolve recall stage casts a wider net — analysis filters quality there, not the floor).
- **Results carry provenance**: each `SearchResult` includes `dateAdded` (the Raindrop save date, `raindrop_created_at`) — surfaced in the API and the result cards since 2026-12-03.
- **Ask/RAG is gone** — the site is search-only ([the Ask-mode removal](remove-ask-mode-productsear-ch-becomes-search-only.md)).

## Alternatives considered
- **Separate vector DB** (Pinecone/Qdrant/Weaviate): rejected — extra infra for 2.3k rows where an in-PG HNSW scan is sub-ms. Postgres already holds the source data.
- **ParadeDB**: rejected as unnecessary given pgvector + native `tsvector` already cover the hybrid need.
- **Larger embedding model / different provider**: `text-embedding-3-small` chosen for cost (~$0.02 to backfill all rows); provider is swappable (Ollama local, Voyage/Cohere) since it's isolated behind the embed script + API.

## Rationale
Keep everything in the Postgres you already have; fuse signals in SQL rather than in app code; isolate the LLM/embedding provider behind a thin seam so it can be swapped without touching search/RAG logic. At 2.3k rows exact/HNSW scan is sub-ms, so a dedicated vector store is pure overhead.

## Consequences
- Two API routes at adoption: `/api/search` (hybrid RRF) and `/api/ask` (streaming RAG with citations) — `/api/ask` was retired with Ask mode; `/api/search` remains, now also serving markdown output (`?format=md` / `Accept: text/markdown`) for LLM clients.
- `bookmark_embeddings` table (pgvector) + HNSW + GIN indexes required (migration shipped).
- A resumable backfill script (`scripts/embed-bookmarks.ts`) must run once (~1 min, ~$0.02) before live search works.
- Search/ask returned a clear "OPENAI_API_KEY not set" error until a real key was configured — historical gate; the live providers are now Voyage (embeddings + rerank) via `VOYAGE_API_KEY`.

## Source
- `research_semantic_search/research_report.md` — research backing the choice (historical)
- `src/lib/server/search.ts` — hybrid RRF query + rerank floor/close-match tiers
- `src/lib/server/rerank.ts` — Voyage cross-encoder client (added post-adoption)
- `scripts/embed-bookmarks.ts` — resumable backfill
- `scripts/migration.sql` / `scripts/migration-voyage-1024.sql` — pgvector + indexes, then the 1024-dim rebuild
- `scripts/calibrate-floor.ts` — floor/ceiling recalibration after any rerank model change
