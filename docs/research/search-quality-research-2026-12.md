# Search Quality Research — better results from the DB

**Date:** 2026-12-02 · **Trigger:** query `i need to deliver a report tomorrow` returned **1 strong match** (score 0.48, 2544ms) while the hero promises *"Describe the problem. Get listings that solve it."* · **Scope:** research only, no code changes.

---

## 0. Current stack (as built, mid-2026 decisions)

| Stage | What runs | Since |
|---|---|---|
| Embeddings | Voyage `voyage-4-large`, **1024-dim** (MRL-truncated), `input_type=query/document` | 2026-07-04 |
| Lexical | Postgres native `tsvector`, `plainto_tsquery('english')` (**AND semantics**), `ts_rank`, GIN index | 2026-07-03 |
| Fusion | RRF `1/(60+rank)` over **full-corpus** ranks of both signals, top 50 = pool | 2026-07-03 |
| Rerank | Voyage `rerank-2.5-lite` over pool; doc = title · purpose · excerpt · tags · **first 1200 chars** of markdown | 2026-11-01 |
| Floor | `RELEVANCE_FLOOR = 0.45`, hard cut, calibrated 2026-11-01 (nonsense ≤ 0.36, good ≥ 0.45) | 2026-11-01 |

Corpus: ~4,846 listings. One blob (`buildSearchText`) feeds both embedding and tsvector.

---

## 1. Diagnosis — why that query returns 1 hit

Four independent causes, all visible in `src/lib/server/search.ts`:

1. **The lexical half is empty for sentence queries.** `plainto_tsquery` joins every remaining term with AND: `need & deliver & report & tomorrow`. Almost no listing contains all four → the text ranking degenerates to `ts_rank = 0` for the whole corpus and `ROW_NUMBER()` breaks ties *arbitrarily*. This exact failure was measured on public benchmarks (zeybek.dev, Oct 2026): with BEIR SciFact's ~12.5-word queries, the AND-parsed keyword half returned **nothing for 274 of 300 queries**. An empty/degenerate side doesn't just fail to help — under RRF's equal weighting it **drags good vector hits down** (fused ts_rank+vector scored 0.594 vs 0.703 for vector *alone* on SciFact).
2. **Full-corpus RRF amplifies the degeneracy.** The SQL ranks *all* rows per signal, then takes top 50 by fused score. With text ranks arbitrary, a lucky tie-break at text #1 can beat a true vector #10 (`1/61` + noise vs `1/70`). The standard pattern is **per-side LIMIT** (top ~100 of each signal, then FULL JOIN) so a doc absent from a side only earns that side's absence.
3. **A hard absolute floor on a per-query score distribution.** Cross-encoder relevance scores are not calibrated probabilities — their distribution shifts query to query. The 0.45 floor was calibrated *globally* (rightly so for nonsense rejection), but borderline queries ("1 result at 0.48") get punished: everything scoring 0.40–0.44 vanishes. The resolve funnel already learned this lesson the hard way ("rerank floor too high can silently empty the candidate pool" — recall now uses floor 0.2 there).
4. **The reranker sees a truncated document.** 1,200 chars was the 2026-11 compromise. The enriched-input decision proved the reranker under-scores when evidence lives in the body — the lever works, it's just pulled only 1/10 of the way on long listings.

Latency note: 2,544ms ≈ query embedding (~0.3–0.5s) + rerank API over 50 × ~1.4k chars (~1.5–2s). The DB part is milliseconds.

---

## 2. What changed since the stack was chosen

### 2.1 Voyage rerank-3 / rerank-3-lite — released Sep 30, 2026 *(highest leverage)*

Source: [blog.voyageai.com/2026/09/30/rerank-3](https://blog.voyageai.com/2026/09/30/rerank-3)

- **Drop-in upgrade**: same API, same 32K context, same price ($0.05 / $0.02 per 1M tokens). Explicitly: *"requires no changes to your code"* and **"score thresholds tuned on Rerank 2.5 continue to work"** (score distributions calibrated to match).
- rerank-3 beats rerank-2.5 by 0.96% avg across 95 datasets; rerank-3-lite beats rerank-2.5-lite by 1.10%; biggest gains on **long documents** (LongEmbed: rerank-3 +3.35% over rerank-2.5) — exactly where the 1,200-char truncation hurts.
- Evaluated **atop voyage-4-large** (our retriever): reranking lifts NDCG@10 by **+6.38%**; rerank-3 also beats Cohere Rerank v4.0 Pro (+2.72%) and Qwen3-Reranker-8B (+3.02%).
- **Instruction-following retained**: queries can carry a natural-language task instruction ("this is a problem statement; judge whether the listing is a tool that solves it").
- Independent corroboration (arXiv 2611.35121, Nov 2026): Voyage Rerank 3 = family-mean nDCG@10 0.588, tied best of 31 tested systems.

### 2.2 Voyage 4 family — released Jan 15, 2026 *(we're on it, but under-using it)*

Sources: [blog.voyageai.com/2026/01/15/voyage-4](https://blog.voyageai.com/2026/01/15/voyage-4), MTEB/RTEB leaderboard snapshot (Nov 23, 2026) via [maximem.ai](https://maximem.ai/blog/best-embedding-models-2026)

- We already embed with voyage-4-large — **still the best hosted embedding model** on the public retrieval board (RTEB). No reason to switch vendor.
- **But we truncate to 1024 dims.** RTEB ranks: voyage-4-large at default 1024 dims = **#9**; at 2048 dims = **#6**; at 2048 dims **with "evolved prompts"** (LLM-optimized query-side task instruction) = **#2**, essentially level with self-hosted Qwen3-Embedding-8B (#1). MRL supports 2048/1024/512/256 on the same model.
- Re-embed cost at ~4.8k listings: roughly 3M tokens ≈ **$0.36** at $0.12/M. The 1024-dim contract lives in migration + Drizzle schema + `EMBEDDING_DIMENSIONS` — a coordinated but small change.
- Family bonus (not quality-relevant, but useful): all voyage-4 models share one embedding space — query-side model can be swapped without re-indexing documents.

### 2.3 BM25 in Postgres went mainstream — ts_rank is now measured-harmful in fusion

Sources: [zeybek.dev measured comparison (Oct 3, 2026)](https://zeybek.dev/blog/hybrid-search-in-postgres-measured), [ParadeDB hybrid manual](https://paradedb.com/blog/hybrid-search-in-postgresql-the-missing-manual), [TigerData pg_textsearch](https://www.tigerdata.com/blog/introducing-pg_textsearch-true-bm25-ranking-hybrid-retrieval-postgres)

Measured on BEIR (SciFact / NFCorpus), nDCG@10:

| Method | SciFact | NFCorpus |
|---|---|---|
| Vector alone (pgvector HNSW) | 0.703 | 0.347 |
| **RRF: ts_rank_cd + vector** (the productsear.ch shape) | **0.594** ← worse than vector alone | 0.324 ← worse |
| RRF: BM25 + vector (pg_search) | **0.735** | **0.358** |
| RRF: BM25 + vector (pg_textsearch) | 0.727 | 0.356 |

- Root cause: `ts_rank`/`ts_rank_cd` are "good at matching, bad at ranking" — **no IDF**, no corpus statistics, no length normalization by default. BM25 adds term frequency saturation, inverse document frequency, length normalization. On SciFact alone, ts_rank_cd ranks the same matches at 0.330 vs BM25's 0.688 — a weak signal fused at equal weight poisons the merge.
- Extension options (all need `shared_preload_libraries`, so provider-dependent):
  - **ParadeDB `pg_search`** (AGPL, Tantivy-based; v0.26) — BM25 + vector + filters **in one index**; fuzzy matching, phrase/proximity, highlighting, synonyms. **Railway ships an official ParadeDB deploy template** (railway.com/deploy/paradedb — Postgres 18 + pg_search + pgvector preinstalled), so it's a service-image swap + `pg_dump`/restore, not a re-architecture.
  - TigerData `pg_textsearch` 1.5.1 (GA Mar 2026), Neon `lakebase_text`, PlanetScale ` Tin` — alternatives tied to their own platforms.
- Tuning trivia from the same measurements: RRF `k = 10` slightly beats `k = 60` (+0.011 / +0.004); weighted normalized score fusion only matches RRF when tuned on labeled queries (we have none at scale — RRF stays).

### 2.4 Query-side techniques — the 2026 consensus is "targeted, not default"

Sources: [Mixpeek guide (Sep 2026)](https://mixpeek.com/guides/query-rewriting-expansion-and-hyde), [HyDE & QE: do they still help (Oct 2026)](https://ashishsrivastav.com/blog/hyde-query-expansion-do-they-help), arXiv 2603.13301 ("Not All Queries Need Rewriting"), arXiv 2605.29271 (CoHyDE, tool retrieval)

- HyDE/query-expansion are **no longer default infrastructure** — strong encoders absorbed most of the win. They are *targeted interventions for register mismatch*: colloquial/slang queries against formally-worded corpora. **That is precisely our case** ("i need to deliver a report tomorrow" vs a listing that says "generates PDF reports from data").
- Failure-mode decision table (Mixpeek): corpus lacks the answer → nothing helps; query underspecified → rewriting; wording register differs → HyDE; multiple readings → multi-query fan-out + fusion.
- Guards: always **search both** the original and the rewritten/HyDE variant and fuse (a bad rewrite gets diluted, not decisive); **cache** rewrites by normalized query (popular queries repeat); expansion (synonyms) helps the *sparse* side, not the dense one.
- CoHyDE nuance: zero-shot HyDE is robust for underspecified queries but is catalog-unaware — feed the rewrite prompt a sample of listing language (we have 4,846 examples to few-shot from).

### 2.5 The floor/threshold problem has new tools

- **Voyage rerank-3 keeps 2.5 score calibration** → the floor survives the upgrade, still re-run `scripts/calibrate-floor.ts` to confirm.
- **Cohere Rerank 5** (Oct 21, 2026) ships *calibrated scores* + "Context Focus" explicitly for threshold-setting — a credible alternative vendor if score calibration becomes a first-class need. Not required if we adopt the structural fixes below.
- **Decision models as rerankers** (arXiv 2611.35121, Nov 25 2026): tiny yes/no models (Perplexity Decider v1.2/1.3, TypeSafe Jev, etc., $0.01–0.10/M tokens via OpenRouter) **match Voyage Rerank 3's ranking quality at 20–45% of the cost**, and *lead* on reasoning-heavy queries (BRIGHT: 17/22 setups above the best dedicated reranker). A yes/no probability of "does this listing solve the stated problem?" is a **better-calibrated floor signal than a raw cross-encoder score**. Caveats: emerging/fast-moving, some providers refuse/block a few % of queries, one model was order-sensitive (keep first-stage order — we would anyway).
- Classic IR guidance on cutoffs (softwaredoug/Shopify): optimize cutoff with precision-over-full-set metrics (F1-style), and never let "1 result" be indistinguishable from "the truth is there's only 1" — **show tiers, be honest**.

### 2.6 Full landscape (checked, not recommended here)

- **Open-source embedders**: Qwen3-Embedding-8B (#1 RTEB), harrier-oss-v1 (MS), Nemotron-3-Embed-8B — all self-host/GPU; wrong fit for a Railway-hosted SvelteKit app with API-only inference. voyage-4-large@2048 keeps us at hosted-SOTA.
- **Learned sparse (SPLADE / pg_sparse)**: beats BM25 in research, but ParadeDB's sparse-vec route means extra index/model infrastructure; BM25 + cross-encoder covers the same ground at 4.8k docs.
- **Late interaction (ColBERT/ColPali, pplx-embed-v2)**: storage-heavy token-level indexes; overkill here.
- **Separate vector DB**: still the right call to reject — 4.8k rows, in-PG scans are sub-ms (original ADR stands).

---

## 3. Suggestions, ranked by effort × impact

### Tier 1 — quick wins, no infra change (days)

1. **rerank-2.5-lite → rerank-3-lite** (or rerank-3 for the last point of quality at 2.5× token price). One env/default change; floor calibration carries over but re-run `calibrate-floor.ts` to confirm; bigger gains specifically on long listings.
2. **Repair the lexical half inside vanilla Postgres:**
   - OR-fold the lexemes: `plainto_tsquery('english', q)` → replace `&` with `|` (one line; measured to un-empty the keyword half for sentence queries),
   - `set_weight` the tsvector (title/tags > body) + `ts_rank_cd(..., normalization)` — better ordering within the weak signal,
   - **per-side LIMIT before fusion**: rank top ~100 per signal in subqueries, FULL JOIN, then RRF — kills the arbitrary-tie promotion failure (this is the pattern every reference implementation uses),
   - consider `k = 60 → 10` (small measured gain).
3. **Feed the reranker more document.** With 32K context: bump 1,200 → ~4,000 chars (latency-neutral-ish) or full markdown on rerank-3-lite (cost at 50 docs × 3k tokens ≈ $0.003/query; latency +). We already measured this lever works (+ranks when evidence is in the body).
4. **Pass a query instruction to the reranker** (rerank-3 instruction-following): e.g. *"The query is a problem statement. Judge whether the listing describes a tool or resource that solves it."*
5. **Two-tier results instead of a hard cliff:** strong (≥ floor) + "close matches" (e.g. 0.32–0.45) rendered collapsed/labeled. The floor stays honest — nonsense still returns nothing — but borderline queries stop looking broken. This directly serves the hero promise and pairs with the existing `poolLimited` flag. (Baymard's no-results UX research: never present a near-empty page as final.)
6. **Re-embed at 2048 dims + query-side task instruction** (evolved-prompt style): RTEB #9 → ~#2 territory. ~$0.36 one-off, coordinated dim-contract change (migration + Drizzle + `EMBEDDING_DIMENSIONS`). Keep the floor: rerank scores don't depend on embed dims.

### Tier 2 — structural (1–2 weeks)

7. **Swap the Postgres service to ParadeDB on Railway** (official template) and move the lexical half to **BM25** (`pdb.score`, one index for BM25 + vector + filters). The single biggest measured lexical win (0.594→0.735 SciFact); also unlocks fuzzy matching (typos), phrase/proximity, real highlighting, and synonyms (map reader vocabulary → listing vocabulary). Cost: service migration (`pg_dump`/restore), AGPL license note (fine for a hosted app using it as a DB, not shipping it).
8. **Adaptive query-side rescue** — apply 2.4's decision table: when strong-match count is low (or query looks sentence-like), run a **second pass** with 1 HyDE hypothetical-listing rewrite + the original query, fuse both retrievals, rerank once. Cache rewrites by normalized query. Few-shot the rewrite prompt with real listing language. Never run it always-on (latency tax on every query).
9. **Data-driven floor maintenance:** search_logs + the diagnostics trace already exist — log per-query score distributions, alert on "N-result pages" rate, recalibrate quarterly or on any model change (the 0.45 calibration is tied to rerank-2.5-lite score behavior and a Nov-2026 corpus snapshot).

### Tier 3 — emerging, watchlist (only if Tier 1–2 plateau)

10. **Decision-model floor judge** (Perplexity Decider via OpenRouter): yes/no relevance probability per candidate on the borderline band → a calibrated keep/drop that replaces the global cliff. Matches commercial rerank quality at 20–45% cost on reasoning-heavy queries. Risks: young ecosystem, occasional refusals, needs the same guardrails (fallback to RRF order — pattern already exists in `search.ts`).
11. **Cohere Rerank 5** as the reranker if calibrated-scores + Context Focus ever become more valuable than Voyage-family coupling.

---

## 4. Evidence table (headline numbers)

| Claim | Number | Source |
|---|---|---|
| ts_rank fusion < vector alone | 0.594 vs 0.703 nDCG@10 (SciFact) | zeybek.dev, Oct 2026 |
| BM25 fusion > vector alone | 0.735 vs 0.703 (SciFact) | zeybek.dev, Oct 2026 |
| AND-parsed queries empty for sentence queries | 274/300 queries returned nothing | zeybek.dev, Oct 2026 |
| rerank-3 vs rerank-2.5 atop voyage-4-large | +6.38% NDCG@10 from reranking; +0.96% over rerank-2.5 | Voyage blog, Sep 2026 |
| rerank-3 thresholds keep working | "score thresholds tuned on Rerank 2.5 continue to work" | Voyage blog, Sep 2026 |
| voyage-4-large RTEB: 1024d → 2048d + evolved prompts | #9 → #6 → **#2** | MTEB/RTEB via maximem.ai, Nov 2026 |
| Decision models = Voyage Rerank 3 quality | 0.540 ≈ 0.540 nDCG@10 family mean, at 20–45% cost | arXiv 2611.35121, Nov 2026 |
| RRF k=10 vs k=60 | +0.011 / +0.004 nDCG@10 | zeybek.dev, Oct 2026 |

---

## 5. Evaluation protocol (before touching anything)

The diagnostics tooling (trace script, rerank debug flag, `calibrate-floor.ts`) + search_logs already support this:

1. Build a **labeled eval set of 50–100 real queries** from search_logs, deliberately including sentence-form problem queries ("i need to deliver a report tomorrow" class), exact-name queries, and 3–5 with genuinely no corpus answer. Label expected listings (owner knows the corpus).
2. Record baseline: nDCG@10 / recall@10 / **strong-match count distribution** (the "1-hit page" rate is the metric the hero promise is failing on).
3. Apply Tier-1 changes **one at a time**, re-measure after each: rerank model → lexical repair → rerank doc length → floor tiers → dims 2048.
4. Re-run `calibrate-floor.ts` after any rerank model change.
5. Only then decide Tier 2 (ParadeDB migration is the one with real migration cost — justify it with the eval numbers).

---

## Sources

- Voyage AI — [rerank-3 announcement](https://blog.voyageai.com/2026/09/30/rerank-3), [Voyage 4 family](https://blog.voyageai.com/2026/01/15/voyage-4/)
- Ahmet Zeybek — [Hybrid search with pgvector got worse until I added BM25](https://zeybek.dev/blog/hybrid-search-in-postgres-measured) (Oct 2026, measured on BEIR)
- ParadeDB — [Hybrid search in PostgreSQL: the missing manual](https://paradedb.com/blog/hybrid-search-in-postgresql-the-missing-manual), [Railway deploy template](https://railway.com/deploy/paradedb)
- TigerData — [pg_textsearch](https://www.tigerdata.com/blog/introducing-pg_textsearch-true-bm25-ranking-hybrid-retrieval-postgres)
- Maximem — [Best embedding models 2026 / RTEB snapshot](https://maximem.ai/blog/best-embedding-models-2026) (Nov 23, 2026)
- reranker.uk — [Rerank model comparison 2026](https://reranker.uk/models)
- Balázs Csorba — [Cross-encoder rerankers compared](https://balazscsorba.com/blog/reranking-models-compared) (Oct 2026)
- Gruber — [Decision Models as Rerankers](https://arxiv.org/html/2611.35121v1) (arXiv, Nov 25, 2026)
- Mixpeek — [Query rewriting, expansion and HyDE](https://mixpeek.com/guides/query-rewriting-expansion-and-hyde) (Sep 2026)
- Srivastav — [HyDE and Query Expansion: Do They Still Help?](https://ashishsrivastav.com/blog/hyde-query-expansion-do-they-help) (Oct 2026)
- Doug Turnbull — [Finding the relevance cutoff](https://softwaredoug.com/blog/2021/05/05/finding-the-cutoff-when-search-results-stop-being-relevant)
- Baymard — [No-results page UX](https://baymard.com/research-articles/no-results-page)
