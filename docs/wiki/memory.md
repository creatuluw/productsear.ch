---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture and global patterns — newest first.
The actual files live in the wiki subfolders; follow the links (clickable in /wiki).
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-02T17:35:16.848Z.

## Recent Decisions

- [Search upgrade: rerank-3-lite + close-match tier + OR-folded lexical half with per-side RRF fusion](decisions/search-upgrade-rerank-3-lite-close-match-tier-or-folded-lexi.md) — Context (2026-12-02)
- [Resolve visual identity — distinct editorial target, reached via a design-variant pass](decisions/resolve-visual-identity-variant-pass.md) — Resolve targets a distinct editorial identity (magazine/blog reading experience) inside the site's token system, but the base build ships on… (2026-12-02)
- [Suggest intake is defended twice — mechanical intake defenses + owner approval via the digest; suggestions carry archetypes](decisions/resolve-suggest-defended-twice.md) — Reader suggestions are gated by mechanical intake defenses (rate limiting, honeypot, length caps, filtering) plus owner approval before they… (2026-12-02)
- [Digest lands Friday; approved articles publish Mondays — approval gates, schedule preferred](decisions/resolve-digest-friday-publish-mondays.md) — The weekly digest cockpit lands Friday afternoon; the owner's approve click is the only publish gate, and approved-and-waiting fresh article… (2026-12-02)
- [Synopsis ballot is reader-driven with machine top-up; reader-sourced topics are credited in the article](decisions/resolve-ballot-reader-driven.md) — Suggest submissions auto-become synopsis-ballot candidates (deduped against past articles); the LLM tops up from corpus signals only when su… (2026-12-02)
- [Structure confirmed at five tabs — your take is the grilling prompt tab, Suggest is the single reader webform](decisions/resolve-five-tabs-confirmed.md) — Owner retracts the turn-8 "your take = webform" reading; the original five-tab structure stands. Your take is the copy-paste grilling prompt… (2026-12-02)
- [Old styling kept; home page is two-state: catalog hero morphs into the original instrument on search](decisions/old-styling-kept-home-page-is-two-state-catalog.md) — **Context.** After one day on "the drafting table" styling (cool paper, orange accent, hard corners, white header) the owner reverted it: **… (2026-12-02)
- [Your take prompt embeds a self-contained grilling protocol](decisions/resolve-your-take-protocol-embedded.md) — The stored "your take" prompt carries a condensed interview/spec protocol inline, self-contained and fetch-free, condensed from the grill-wi… (2026-12-02)
- [Reader-driven topic sourcing with explicit reader credit](decisions/reader-driven-topic-sourcing.md) — Weekly ballot topics are sourced from readers (with machine top-up), rather than being generated purely by the owner or algorithm. Reader-so… (2026-12-02)
- [Your take prompt derived at publish time and stored with the article](decisions/resolve-your-take-stored.md) — The drafting LLM derives the "your take" grilling prompt during drafting; the owner reviews and edits it on the draft surface before approva… (2026-12-02)
- [Home/search redesigned to "the catalog" on "the drafting table" styling with white header](decisions/home-search-redesigned-to-the-catalog.md) — **Context.** A variate session (2026-12-02) put three layout takes and three styling takes in front of the owner as live variants on `src/ro… (2026-12-02)
- [Resolve launches as a standalone soft-launch surface — /resolve + /resolve.xml, nav-hidden](decisions/resolve-launches-as-soft-launch-surface-nav-hidden.md) — Resolve ships at a standalone /resolve hub with its own RSS feed, included in sitemap and llms.txt but without a nav entry until the format … (2026-12-02)
- [Your take collapses into reader webform; article Suggestions absorbed](decisions/your-take-webform-retracted.md) — User redefined "your take" as a reader-facing webform (solution ideas + future-article problems). This collides with the settled tab structu… (2026-12-02)
- [Tab-2 picks are search-proposed with owner veto; the draft records a reasoning trail on a management surface](decisions/resolve-tab2-hybrid-picks.md) — Solution-path picks are proposed by corpus searches the drafting agent runs, the owner edits them on a draft page, and the draft stores a re… (2026-12-02)
- [Resolve gets fresh dedicated tables, not feed_items reuse](decisions/resolve-fresh-tables-not-feed-items.md) — Context (2026-12-02)

## Active Rules

- [Interpret repeated invalid gate as corpus thinness](rules/interpret-repeated-invalid-gate-as-corpus-thinness.md) — If the selection gate returns `valid=false` across 2+ consecutive runs, treat it as evidence the collection lacks strong candidates for that… (2026-12-02)
- [Case-frame requirements must drive corpus search queries](rules/case-frame-requirements-must-drive-corpus-search.md) — Derive the case frame (goal + acceptance criteria + requirements) **before** any search, and aim the corpus queries at those requirements — … (2026-12-02)
- [Selection validity gate: ≥4 picks above 6/10 fit](rules/selection-validity-gate-4-picks-above-6-10-fit.md) — A resolve article is only valid if the pool produces **at least 4 picked items with fit score > 6/10**. One expansion round (6 queries, deep… (2026-12-02)
- [Refuse to ship empty pipeline outputs; revert status instead](rules/refuse-to-ship-empty-pipeline-outputs-revert.md) — Never email/notify on empty content: the finalize step must guard against empty articles and revert the post to `shortlist` (or prior status… (2026-12-02)
- [Never trust LLM JSON mode; use plain text for prose and normalize verdict vocabulary](rules/never-trust-llm-json-mode-use-plain-text.md) — During the Nov/Dec provider degradation, JSON mode returned invalid, empty, or mis-keyed payloads for both providers. Always assume: (1) ver… (2026-12-02)
- [Ballot must always show 3 options with self-explanatory metadata](rules/ballot-must-always-show-3-options.md) — The ballot UI/backend should always present exactly 3 options, each with a description, excerpt, and title that are self-explanatory enough … (2026-12-02)
- [Drafting fallback for unvoiced prod deploys](rules/drafting-fallback-for-unvoiced-prod-deploys.md) — Until the Railway volume with te9-writing/unslop skills is mounted, run the drafting stage locally with `SKILLS_DIR=E:\skills.te9.dev` (same… (2026-12-02)
- [Seeds must use the real search pipeline, not naive keyword queries](rules/seeds-must-use-the-real-search-pipeline-not-naive.md) — Any seed/demo data generation should go through the same path the live pipeline uses (derive queries from the problem → hybrid search + rera… (2026-12-02)
- [Visually verify every variate position](rules/visually-verify-every-variate-position.md) — svelte-check doesn't cover `.variate/` (outside `src/`), so typecheck is not enough. Always switch each position in, watch the dev server, a… (2026-12-02)
- [Check license before moving private assets into a public repo](rules/check-license-before-moving-private-assets.md) — Before committing any skill or profile file into this public repo, verify its license. Anything Proprietary (e.g. `te9-writing` / `my-writin… (2026-12-02)
- [Verify feature-flag flips in both states on a test port before deploy](rules/verify-feature-flag-flips-in-both-states.md) — When flipping a feature off/on via settings flag, run a prod build on a local test port and verify the ON state renders fully and the OFF st… (2026-12-02)
- [Commit with explicit pathspec when unrelated staged files exist](rules/commit-with-explicit-pathspec-when-unrelated.md) — When the worktree holds staged files from earlier sessions (here, 69 wiki renames), always pass an explicit pathspec to `git commit` — a bar… (2026-11-25)
- [Verify production runtime env vars before declaring a send pipeline armed](rules/verify-production-runtime-env-vars-before.md) — **Guideline:** Before declaring any external-send or API-integration pipeline operational (utobo email, Drum approval mails, The Digest send… (2026-11-12)
- [Back up and dry-run the restore before any destructive bulk delete](rules/back-up-and-dry-run-the-restore-before-any.md) — **Guideline:** Before a destructive bulk DELETE against `te9_dev` (e.g. wiping a table like `feed_items`), run the three-step interlock — an… (2026-11-07)
- [OG endpoint assets must fail soft: lazy-read with try/catch, omit gracefully](rules/og-endpoint-assets-must-fail-soft-lazy-read-with.md) — **Guideline:** Any binary asset an OG/social-card renderer depends on (mascot PNG, fonts, future images) must be loaded **tolerantly**: a la… (2026-11-07)
- [Probe responsive overflow programmatically; don't eyeball screenshots](rules/probe-responsive-overflow-programmatically.md) — **Guideline:** For any responsive change, verify overflow by measurement, not by looking at screenshots. Build (`npm run build`), serve `nod… (2026-11-06)
- [Redesign surfaces via the Gestalt diagnosis-then-map method](rules/redesign-surfaces-via-the-gestalt-diagnosis-then.md) — **Guideline:** When a redesign request lands ("make X read/enjoy better"), run the nine Gestalt principles (common region, closure, proximit… (2026-11-06)
- [Style with semantic theme tokens only — never hardcode colors](rules/style-with-semantic-theme-tokens-only-never.md) — **Guideline:** Every color in components and raw CSS must reference the semantic theme tokens (`var(--canvas)`, `var(--ink)`, `var(--accent)… (2026-11-06)
- [Brainstorm pacing: one idea + one grill question per turn, branch ledger](rules/brainstorm-pacing-one-idea-one-grill-question-per.md) — **Guideline:** In ideation/brainstorm sessions with this user, do **not** batch multiple questions or a big idea menu into one turn. Each tu… (2026-11-06)
- [Interview questions ship with lettered options plus a proceed/notes/add-your-own round](rules/interview-questions-ship-with-lettered-options.md) — **Guideline:** In any planning/design interview with this user (grill-docs-style P2 rounds, feature scoping, content-brainstorm triage), nev… (2026-11-06)
- [Verify the serving process on a test port before trusting smoke tests](rules/verify-the-serving-process-on-a-test-port-before.md) — **Guideline:** After any restart of a local `node build` preview server, verify what actually serves the test port `netstat -ano | findstr :… (2026-11-06)
- [Attribute build failures before fixing; never touch a concurrent session's in-progress work](rules/attribute-build-failures-before-fixing-never.md) — **Guideline:** When a whole-project check (`npm run build`, typecheck) fails in this repo, attribute the errors **before** treating your own… (2026-11-06)
- [Check the index before committing; use pathspec-scoped commits in repos with pre-staged changes](rules/check-the-index-before-committing-use-pathspec.md) — **Guideline:** Before running `git commit` in any repo — especially auxiliary/external repos like `E:\skills.te9.dev` whose indexes accumula… (2026-11-06)
- [Prepare and dry-run the rollback script before generating derived rows](rules/prepare-and-dry-run-the-rollback-script-before.md) — **Guideline:** When a bulk data mutation against `te9_dev` is committed for real (no rollback wrapper), write and dry-run-verify the undo sc… (2026-11-06)
- [Validate generated SQL inserts with a rollback-wrapped dry run against the live DB](rules/validate-generated-sql-inserts-with-a-rollback.md) — **Guideline:** Before declaring a generated/hand-written INSERT or migration SQL file ready to run, execute it against the real database ins… (2026-11-06)

## Preferences & Conventions

- [Suggested v1 spotlight starting five](preferences/suggested-v1-spotlight-starting-five.md) — Starting set: Teardown, Head-to-Head Comparison, Ranked Listicle, State-of-the-Archetype Report, Search Demand Memo — chosen so no two overl… (2026-11-19)

## Recent Learnings — development patterns

- [String-patch edits lose to encoding drift; use edit tool](learnings/string-patch-edits-lose-to-encoding-drift-use-edit-tool.md) — Repeated string-patching of source files kept failing due to encoding drift (non-ASCII/smart-quote drift in the file vs patch markers). Line… (2026-12-02)
- [Analysis JSON truncates on full 15-candidate pools](learnings/analysis-json-truncates-on-full-15-candidate-pools.md) — When the selection funnel's analysis stage receives the full 15-candidate pool, its JSON output can truncate mid-array ("Unexpected end of J… (2026-12-02)
- [Run-to-run LLM variance destabilizes the selection gate](learnings/run-to-run-llm-variance-destabilizes-the-selection-gate.md) — Judgment scores on the same candidate pool fluctuate significantly across runs (one run: 4 picks at 9/9/8/8; another: only 2 above 6/10). Th… (2026-12-02)
- [Verdict-union fix was lost to concurrent commit](learnings/verdict-union-fix-was-lost-to-concurrent-commit.md) — A parallel session's search-upgrade commit overwrote the verdict-union fix in pipeline.ts (their rerank work touched the same resolve stage)… (2026-12-02)
- [Rerank model change affects the other session's resolve stages](learnings/rerank-model-change-affects-the-other-session-s-resolve-stag.md) — The `RERANK_MODEL` swap (rerank-3-lite) also feeds resolve-recall stages owned by the concurrent session. Calibration is believed compatible… (2026-12-02)
- [Deferred search upgrades pending labeled eval](learnings/deferred-search-upgrades-pending-labeled-eval.md) — Deliberately postponed until the eval labeling (`docs/research/eval-labeling-2026-12-02.md`) is filled in: ParadeDB BM25 migration, 2048-dim… (2026-12-02)
- [Concurrent-session deploys need scoped commits](learnings/concurrent-session-deploys-need-scoped-commits.md) — Two sessions pushed to main concurrently (`104e3b3` then `046b5bb`); the interleave was clean only because commits were scoped to each sessi… (2026-12-02)
- [Close-match band structurally gated by strong matches](learnings/close-match-band-structurally-gated-by-strong-matches.md) — The close-matches tier only renders when at least one strong match exists, so gibberish queries can never surface close-band results (verifi… (2026-12-02)
- [Windows process.exit triggers libuv assertion in probe scripts](learnings/windows-process-exit-triggers-libuv-assertion-in-probe-scrip.md) — Probe/eval scripts that call `process.exit` on Windows can surface a trailing libuv assertion during teardown. This is a script-only artifac… (2026-12-02)
- [Tag-anchored recall outperforms text search alone](learnings/tag-anchored-recall-outperforms-text-search-alone.md) — Adding a tag mix to the matching algorithm (tag-anchored recall + tag-match boost on top of RRF/embedding/cross-query signals) materially im… (2026-12-02)
- [NULL article_tags from JSON.stringify(undefined)](learnings/null-article-tags-from-json-stringify-undefined.md) — Crash root cause: passing `JSON.stringify(undefined)` into an `array_agg` over an empty set yields NULL `article_tags`. Fixed with a COALESC… (2026-12-02)
- [Tags stored as JSON-text, not text[]](learnings/tags-stored-as-json-text-not-text.md) — In the items DB, `tags` is a TEXT column containing a JSON array (e.g. `["data analytics"]`), so it must be parsed via `::jsonb` (or `jsonb_… (2026-12-02)
- [ParadeDB pg_search and Voyage rerank-3 are the new mid-2026 options](learnings/paradedb-pg-search-and-voyage-rerank-3-are-the-new-mid-2026-.md) — ParadeDB `pg_search` measured fusion 0.735 vs the current ts_rank shape 0.594 on SciFact, and Railway ships an official ParadeDB template (i… (2026-12-02)
- [Lexical half of search breaks on sentence queries due to plainto_tsquery AND](learnings/lexical-half-of-search-breaks-on-sentence-queries-due-to-pla.md) — `plainto_tsquery` ANDs all query terms, so conversational queries like "i need to deliver a report tomorrow" leave the lexical side empty/de… (2026-12-02)
- [Search-quality research Dec 2026: rerank-3 drop-in, 2048-dim re-embed, BM25 via ParadeDB, two-tier floor](learnings/search-quality-research-dec-2026-rerank-3-drop-in-2048-dim-r.md) — Full research report: `docs/research/search-quality-research-2026-12.md` (research-only, no code changes). Trigger: query "i need to deliver… (2026-12-02)
- [LLM-output robustness layers in analyst parsing](learnings/llm-output-robustness-layers-in-analyst-parsing.md) — Analyst LLM responses are normalized defensively: verdict-vocabulary bucketing ("rejected"/"top pick"/"backup"), 0–1 vs 0–10 fit-scale norma… (2026-12-02)
- [Article↔tools mapping lives in candidates.picked[].listing_id](learnings/article-tools-mapping-lives-in-candidates-picked.md) — Per-article tech/tools answerability already exists: `resolve_posts` exposes `archetype`, `candidates.frame`, `candidates.picked[]` (with `l… (2026-12-02)
- [Reporting article invalid because corpus lacks BI/data-analytics tooling](learnings/reporting-article-invalid-because-corpus-lacks.md) — The reporting paradox case is not a pipeline bug — the corpus itself is thin on BI/reporting tools. Gate correctly returns `valid=false` wit… (2026-12-02)
- [Article validity scoring rules](learnings/article-validity-scoring-rules.md) — Articles qualify as goals/criteria/feature requirements only when matched to more than 3 collection items each scoring above 6/10. An articl… (2026-12-02)
- [Editing prod scripts via heredoc/string-patch mangles escapes and unicode](learnings/editing-prod-scripts-via-heredoc-string-patch.md) — Remote patching repeatedly failed on em-dash encoding mismatches, literal `\n` vs newline escapes, and doubled statements from splices. Pref… (2026-12-02)

## Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions. (2026-11-10)

## Global Patterns

- [Validity gate for article selections](pages/concepts/validity-gate-for-article-selections.md) — A shortlist is `valid=true` only if ≥4 items score fit >6/10; otherwise the article is invalid and blocked from proceeding. Demonstrated liv… (2026-12-02)
- [Resolve weekly publishing rhythm](pages/concepts/resolve-weekly-publishing-rhythm.md) — The content pipeline follows a fixed weekly cycle: ballots open early in the week, drafting happens midweek, the Friday digest is where revi… (2026-12-02)
- [Resolve weekly post format](pages/concepts/resolve-weekly-post-format.md) — Resolve is a weekly article structured as five tabs: (1) intro + synopsis of a problem, (2) solution paths drawing on packages/articles from… (2026-12-02)
- [Spotlight write-up format taxonomy](pages/concepts/spotlight-write-up-format-taxonomy.md) — Editorial catalog of 16 write-up structures in 4 families for promoting database listings: A) single-listing (Teardown, First-Run Guide, Cur… (2026-11-19)
- [Search and LLM discovery layer](pages/concepts/search-and-llm-discovery-layer.md) — The site-wide layer that makes productsear.ch findable and legible to three machine audiences — search-engine crawlers, AI answer-engine cra… (2026-11-10)
- [LLM content negotiation](pages/concepts/llm-content-negotiation.md) — What is it? (2026-11-06)
- [URL-driven search state](pages/concepts/url-driven-search-state.md) — What is it? (2026-08-25)
- [Hybrid search via Reciprocal Rank Fusion](pages/concepts/hybrid-search-via-reciprocal-rank-fusion.md) — What is it? (2026-07-03)

<!-- wiki-memory:end -->
