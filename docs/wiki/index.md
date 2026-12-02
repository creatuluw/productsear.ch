---
okf_version: "0.2"
---

# Project Knowledge Wiki

<!-- wiki-nav:start -->
## Navigation map

Auto-generated detailed index of every docs/wiki/ concept — the map the LLM uses to locate information. 228 concept(s). Regenerated on init and on wiki_mark_synced. Generated 2026-12-02T09:29:19.228Z.

Each entry: [title](concept-id.md) — description. Links are clickable in /wiki; pass the concept-id (link target minus .md) to wiki_get.

### Core concepts

- [Glossary](glossary.md) — Key terms for this project.
- [Overview](overview.md) — What this project contains and its structure.

### Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions.

### Pages

- [agentos-sdk.dev design system extraction](pages/artifacts/agentos-sdk-dev-design-system-extraction.md) — Reference design system reverse-engineered from https://agentos-sdk.dev/, to be replicated on productsear.ch. Captures exact color tokens, typography, signature
- [digital-products-repo index](pages/artifacts/digital-products-repo-index.md) — digital-products-repo index
- [digital-products-repos activity split CSVs](pages/artifacts/digital-products-repos-activity-split-csvs.md) — The activity-checked split of the 2,896 missing-repo candidates into 1,145 active and 1,751 inactive CSVs, with fresh GitHub metadata and days-since-last-push.
- [digital-products-repos-missing CSV](pages/artifacts/digital-products-repos-missing-csv.md) — CSV of 2,896 GitHub repos found by the repo-scan pipeline that are not yet bookmarked in te9_dev.bookmarks — ingestion candidates sorted by stars, with source Raindrop creation dates.
- [docs/write-up-examples gallery (17 files)](pages/artifacts/docs-write-up-examples-gallery-17-files.md) — 16 self-contained HTML write-up examples (Families A–D) plus `index.html` gallery, stored in `E:\productsear.ch\docs\write-up-examples`. Each demonstrates one S
- [host0.ai and clawrun.sh design references](pages/artifacts/host0-ai-and-clawrun-sh-design-references.md) — Two live sites the user endorsed ("i like") as aesthetic north stars for the upcoming site redesign: https://host0.ai/ and https://clawrun.sh/. Both were fetche
- [Impeccable design brief (P4)](pages/artifacts/impeccable-design-brief-p4.md) — The **design brief** is the P4 gate deliverable of the impeccable design-studio redesign: the self-sufficient handover spec from which the approved design gets 
- [Impeccable pattern one-pager (P3)](pages/artifacts/impeccable-pattern-one-pager-p3.md) — The **pattern one-pager** is the P3 gate deliverable of the impeccable design-studio redesign: a single self-contained HTML page showing the "80% base" layout f
- [insert-missing-repos-active-30d.sql](pages/artifacts/insert-missing-repos-active-30d-sql.md) — What is it?
- [productsear.ch promo video](pages/artifacts/productsear-ch-promo-video.md) — An animated ~6-scene promo MP4 that introduces productsear.ch: semantic bookmark search via hybrid retrieval ([[hybrid-search-via-reciprocal-rank-fusion]]) plus
- [Spotlight hand-off document (HANDOFF.md)](pages/artifacts/spotlight-hand-off-document-handoff-md.md) — `docs/write-up-examples/HANDOFF.md` is the cold-start pickup document for the Spotlight build: goal (admin search → promote → LLM draft in one of 16 formats → e
- [Spotlight write-up examples (16 formats)](pages/artifacts/spotlight-write-up-examples-16-formats.md) — What it is
- [The Drum feed spec](pages/artifacts/the-drum-feed-spec.md) — **The Drum feed spec** — the formal, converged specification for the [The Drum feed](../entities/the-drum-feed.md) entity, committed at `docs/specs/the-drum.md` after the 15-turn diverge/con
- [Hybrid search via Reciprocal Rank Fusion](pages/concepts/hybrid-search-via-reciprocal-rank-fusion.md) — What is it?
- [LLM content negotiation](pages/concepts/llm-content-negotiation.md) — What is it?
- [Search and LLM discovery layer](pages/concepts/search-and-llm-discovery-layer.md) — The site-wide layer that makes productsear.ch findable and legible to three machine audiences — search-engine crawlers, AI answer-engine crawlers/agents, and so
- [Spotlight write-up format taxonomy](pages/concepts/spotlight-write-up-format-taxonomy.md) — Editorial catalog of 16 write-up structures in 4 families for promoting database listings: A) single-listing (Teardown, First-Run Guide, Curator's Note, Comebac
- [URL-driven search state](pages/concepts/url-driven-search-state.md) — What is it?
- [Admin console (/admin)](pages/entities/admin-console-admin.md) — What it is
- [Admin feed console (/admin/feed)](pages/entities/admin-feed-console-admin-feed.md) — What it is
- [API ask endpoint](pages/entities/api-ask-endpoint.md) — What is it?
- [API search endpoint](pages/entities/api-search-endpoint.md) — What is it?
- [Archive page](pages/entities/archive-page.md) — `/archive` — the chronological all-entries surface of productsear.ch, displayed as **"listings"** (URLs stay /archive). Newest-first by raindrop_created_at, paginated 20/page.
- [Bookmark archetype system](pages/entities/bookmark-archetype-system.md) — The bookmark archetype system classifies every bookmark in the corpus into a curated set of **30 canonical archetypes** (AI Coding Agent, RAG & Search, Open Sou
- [Collections pages](pages/entities/compendium-pages.md) — `/collections` (index) and `/collections/[slug]` (group) — the archetype roll-up surface. The index lists all **30 canonical archetypes** with live counts; ea
- [Corpus enrichment pipeline (sync/crawl/analyze)](pages/entities/corpus-enrichment-pipeline-sync-crawl-analyze.md) — What is it?
- [Daily embed-new-bookmarks workflow](pages/entities/daily-embed-new-bookmarks-workflow.md) — `.github/workflows/embed-new-bookmarks.yml` — a GitHub Actions scheduled workflow that keeps the corpus enriched nightly. **Since 2026-11-06 it runs the full en
- [Drum email approval pipeline](pages/entities/drum-email-approval-pipeline.md) — **The Drum email approval pipeline** — the code path that turns every drum draw into a **draft first, decision second**: the drawn card is emailed to the owner 
- [Dynamic XML sitemap endpoint](pages/entities/dynamic-xml-sitemap-endpoint.md) — `/sitemap.xml` — the dynamic XML sitemap serving the **hub URLs** of productsear.ch: 6 static surfaces + all 30 archetype collections = **36 URLs**. Listing pag
- [Embed-bookmarks backfill script](pages/entities/embed-bookmarks-backfill-script.md) — What is it?
- [Feed feature flags](pages/entities/feed-feature-flags.md) — Master switch (enabled) + two admin-toggled visibility flags on te9_dev.feed_settings — the master takes the whole Drum dark; the visibility flags show/hide the nav link and homepage latest-3 block independently.
- [feed.xml RSS endpoint](pages/entities/feed-xml-rss-endpoint.md) — `/feed.xml` — The Drum as RSS 2.0, letting readers subscribe to the 48h-draw feed in any feed reader.
- [Homepage system drawer](pages/entities/homepage-system-drawer.md) — The bottom-sheet drawer on the productsear.ch homepage that holds the system-metadata blocks — the vital-signs panel (listings / last 30 days / synced / analyze
- [InfoTip component](pages/entities/infotip-component.md) — `src/lib/components/InfoTip.svelte` — a lightweight hover/focus tooltip for homepage methodology terms and vital-signs metric labels
- [JsonLd.svelte component](pages/entities/jsonld-svelte-component.md) — `src/lib/components/JsonLd.svelte` — a head component that renders a schema.org JSON-LD `<script type="application/ld+json">` block from server-owned data.
- [LlmDoc component](pages/entities/llmdoc-component.md) — `src/lib/components/LlmDoc.svelte` — the browser-facing renderer for llms views. Receives the server-built markdown string and renders it as a **machine-readout
- [llms.txt agent index](pages/entities/llms-txt-agent-index.md) — `/llms.txt` — the curated, llmstxt.org-convention index of productsear.ch for LLMs and AI agents, generated at request time with live corpus stats so agents alw
- [product-search mascot (illo character pack)](pages/entities/product-search-mascot-illo-character-pack.md) — The official brand mascot for productsear.ch: **product-search**, a bookmark-ribbon character in the illo plugin's **riso** look — the ribbon that has already f
- [Receipt-card OG image route](pages/entities/receipt-card-og-image-route.md) — Receipt-card OG image route
- [repo-scan pipeline](pages/entities/repo-scan-pipeline.md) — One-off checkpointed Node pipeline (`.archive/repo-scan/`) that matched all 4,224 bookmarks against open-source GitHub repos — provenance for the digital-products repo index
- [Rerank service](pages/entities/rerank-service.md) — `src/lib/server/rerank.ts` — a thin client for the Voyage `rerank-2.5-lite` cross-encoder rerank API.
- [Search diagnostics](pages/entities/search-diagnostics.md) — Search-quality diagnostic tooling shipped with the 2026-11-01 rerank fix: a trace script for the retrieval stages, a debug env flag for the rerank stage, and a 
- [Search logging (search_logs)](pages/entities/search-logging-search-logs.md) — What it is
- [The Digest (email digest pipeline)](pages/entities/the-digest-email-digest-pipeline.md) — The Digest (email digest pipeline)
- [The Drum feed](pages/entities/the-drum-feed.md) — **The Drum** is productsear.ch's corpus-narrated magazine feed — a machine-drafted, human-gated stream of 11 item types — 10 drawing today — published on a **da
- [utobo email platform](pages/entities/utobo-email-platform.md) — utobo.com (**utobo Email**) — the external SaaS that provides productsear.ch's outbound email infrastructure: transactional email, newsletters, campaigns, and a
- [utobo Email (transactional email service)](pages/entities/utobo-email-transactional-email-service.md) — **utobo Email** is the email service powering outbound (and optionally inbound) mail for productsear.ch — transactional, marketing, and sequences, built on AWS
- [Utobo sending-domain DNS records](pages/entities/utobo-sending-domain-dns-records.md) — The four DNS records at GoDaddy that make productsear.ch a **verified sending domain on utobo** (utobo.com) — the email-sending infrastructure for the site. Wri
- [WaveLoader component](pages/entities/waveloader-component.md) — A CSS-only animated loading indicator shown in the latency gauge box while a search runs; it swaps to the `{tookMs}ms` latency readout when the search completes
- [Page Templates](pages/TEMPLATES.md) — Reference templates for Concept, Entity, and Artifact pages. Follow these when using wiki_note_page.

### Decisions

- [Adapt every public surface for touch/mobile — rethink, don't scale](decisions/adapt-every-public-surface-for-touch-mobile.md) — **Context.** The site was desktop-first. A diagnosis pass (impeccable adapt skill, run through the [[rules/redesign-surfaces-via-the-gestalt-diagnosis-then-map-
- [Add a corpus-narrated magazine feed to productsear.ch (proposed)](decisions/add-a-corpus-narrated-magazine-feed.md) — Context
- [Adopt agentos-sdk.dev visual design system](decisions/adopt-agentos-sdk-dev-visual-design-system.md) — Context
- [Adopt cross-encoder reranking (Voyage rerank-2.5-lite) on top of RRF hybrid search](decisions/adopt-cross-encoder-reranking-voyage-rerank-2-5.md) — Context
- [Adopt dark theme via semantic token swap on html.dark (reverses earlier deferral)](decisions/adopt-dark-theme-via-semantic-token-swap-on-html.md) — Context
- [Adopt full search-engine and LLM discovery infrastructure](decisions/adopt-full-search-engine-and-llm-discovery.md) — Context
- [Adopt product-search bookmark-ribbon mascot as the brand character](decisions/adopt-product-search-bookmark-ribbon-mascot-as-the.md) — Context
- [Content-negotiate llms views: raw text/markdown for LLM clients, rendered markdown for browsers](decisions/content-negotiate-llms-views-raw-text-markdown-for.md) — Context
- [Corpus feed anatomy: stream + stack; Ambition Path accepted; The Pulse pitched (proposed)](decisions/corpus-feed-anatomy-stream-stack-ambition-path.md) — Context
- [Detect LLM clients by user-agent allowlist, not Accept header alone, for raw-markdown negotiation](decisions/detect-llm-clients-by-user-agent-allowlist.md) — Context
- [Drum draw cadence: once daily at 07:00 Amsterdam time](decisions/drum-draw-cadence-once-daily-at-07-00-amsterdam.md) — Context
- [Drum draw retimed to 06:00 Amsterdam (cron 05:03 UTC, DST drift accepted)](decisions/drum-draw-retimed-to-06-00-amsterdam-cron-05-03.md) — Context
- [Drum draw schedule made miss-proof (cron redundancy)](decisions/drum-draw-schedule-made-miss-proof-cron-redundancy.md) — Context
- [Drum items gate on email approval — preview + Approve / Generate new / Skip mailed to the owner before anything publishes](decisions/drum-items-gate-on-email-approval-preview-approve.md) — Context
- [Drum rotation never draws the same type twice in a row](decisions/drum-rotation-never-draws-the-same-type-twice.md) — Context
- [Dual-view surfaces: humans | llms tabs with ?view=llm on every route](decisions/dual-view-surfaces-humans-llms-tabs-with-view-llm.md) — Context
- [Elegant shared OG cards: one card builder in $lib/server/og plus a dedicated Drum OG endpoint](decisions/elegant-shared-og-cards-one-card-builder-in-lib.md) — Context
- [Embedding provider: Voyage voyage-4-large (1024-dim)](decisions/embedding-provider-voyage-voyage-4-large-1024-dim.md) — Context
- [Enrich reranker input with page content; show 30 results](decisions/enrich-reranker-input-with-page-content-show-30.md) — Context
- [Feed round 10: Tombola selection corpus-derived; Origin card parked; The Floor pitched (aggregated search misses)](decisions/feed-round-10-tombola-selection-corpus-derived.md) — Context
- [Feed round 11: The Floor in (type #10), Impress the Boss in as user-originated type #11; The Drum pitched (countdown mechanic)](decisions/feed-round-11-the-floor-in-type-10-impress.md) — Context
- [Feed round 12: editorial workflow in (corpus-drafted, admin-approved); artifact source D hybrid+origin tags; The Drum in; The Digest pitched (utobo email)](decisions/feed-round-12-editorial-workflow-in-corpus.md) — Context
- [Feed round 12 wrap: approvals are per-item admin toggles; The Digest in as admin-toggled dark launch (off by default); The Backlog pitched (launch pre-draft)](decisions/feed-round-12-wrap-approvals-are-per-item-admin.md) — Context
- [Feed round 13: stream order fixed round-robin; The Backlog in (draw-time drafts + auto-publish); inline editor on all posts; accounts = phase 2; Same Day Last Year pitched (type #12)](decisions/feed-round-13-stream-order-fixed-round-robin.md) — Context
- [Feed round 14: Same Day Last Year out; the feed is named The Drum; convergence slate locked pending final verdict (Q15)](decisions/feed-round-14-same-day-last-year-out-the-feed.md) — Context
- [Feed round 6: Bluesky-only share; Receipt cards accepted](decisions/feed-round-6-bluesky-only-share-receipt-cards.md) — Context
- [Feed round 7: v1 ships all 7 item types; The Walk pitched](decisions/feed-round-7-v1-ships-all-7-item-types-the-walk.md) — Context
- [Feed round 8: homepage shows 3 latest feed cards; The Walk in, Ribbon's Diary re-pitched](decisions/feed-round-8-homepage-shows-3-latest-feed-cards.md) — Feed round 8: homepage shows 3 latest feed cards; The Walk in, Ribbon's Diary re-pitched
- [Feed round 9: cadence 1 item/2 days admin-configurable; The Tombola in as type #9; The Origin card pitched](decisions/feed-round-9-cadence-1-item-2-days-admin.md) — Context
- [Feed stream runs on rotation (personalization post-accounts); The Pulse accepted; Receipt cards pitched (proposed)](decisions/feed-stream-runs-on-rotation-personalization-post.md) — Context
- [Homepage content/system-metadata split: auto-opening search drawer](decisions/homepage-content-system-metadata-split-auto.md) — **Context.** The homepage carried two system-metadata blocks inline in the page flow — the retrieval-methodology line (semantic + full-text · cross-encoder rera
- [Hybrid semantic search stack: pgvector + tsvector with RRF fusion](decisions/hybrid-semantic-search-stack-pgvector-tsvector.md) — Context
- [Machine-readout console identity for ?view=llm surfaces](decisions/machine-readout-console-identity-for-view-llm.md) — Context
- [Product-search corpus pipeline is self-contained in productsear.ch](decisions/product-search-corpus-pipeline-is-self-contained.md) — Context
- [Receipt-card OG images: hand-built SVG + @resvg/resvg-js (replaces broken-outside-Vercel @vercel/og)](decisions/receipt-card-og-images-hand-built-svg-resvg-resvg.md) — Context
- [Redesign The Drum /feed around the nine Gestalt principles](decisions/redesign-the-drum-feed-around-the-nine-gestalt.md) — **Context.** The `/feed` page (The Drum, [[pages/entities/the-drum-feed]]) had shipped as a functional column of hairline-separated rows: unbounded cards with f
- [Remove Ask mode — productsear.ch becomes search-only](decisions/remove-ask-mode-productsear-ch-becomes-search-only.md) — Context
- [Rename compendium to collections (routes moved, 308 redirects)](decisions/rename-compendium-to-collections-routes-moved-308.md) — Context
- [Repo-scan pipeline: cheapest-first phases; npm/PyPI registry lookups replace GitHub slug-guessing](decisions/repo-scan-pipeline-cheapest-first-phases-npm-pypi.md) — Context
- [Reshape the corpus feed as a listings feed of item types: pitches, One Save, Two Futures (proposed)](decisions/reshape-the-corpus-feed-as-a-listings-feed.md) — Context
- [Serve the LLM usage guide at /skill.md and distill it into the llms-view preamble](decisions/serve-the-llm-usage-guide-at-skill-md-and-distill.md) — Context
- [Set up utobo as transactional email sender for productsear.ch; DMARC downgraded to p=none (temporarily)](decisions/set-up-utobo-as-transactional-email-sender.md) — Context
- [Shift visual design to instrument-grade precision-tool system (OKLCH)](decisions/shift-visual-design-to-instrument-grade-precision.md) — Context
- [Store bookmark archetypes as multi-entry JSONB on an app-owned table](decisions/store-bookmark-archetypes-as-multi-entry-jsonb-on.md) — Context
- [The Drum converged (Q15-A) — formal spec written at docs/specs/the-drum.md](decisions/the-drum-converged-q15-a-formal-spec-written.md) — Context
- [The Drum fully deactivated — master switch + disabled cron](decisions/the-drum-deactivated.md) — Context
- [The Pulse demoted to monthly — opens each month covering the last month](decisions/the-pulse-demoted-to-monthly.md) — Context
- [The Walk demoted to half frequency (20-day minimum gap) and its trail items made clickable](decisions/the-walk-demoted-to-half-frequency-20-day-minimum.md) — Context
- [Trim sitemap.xml to hub surfaces only — no individual listing URLs](decisions/trim-sitemap-xml-to-hub-surfaces-only.md) — Context
- [Use Plausible for privacy-friendly site analytics, wired in app.html](decisions/use-plausible-for-privacy-friendly-site-analytics.md) — Context
- [User-facing vocabulary is "listings" — display-terms-only rename, URLs stay /archive](decisions/user-facing-vocabulary-is-listings-display-terms.md) — Context

### Rules

- [Attribute build failures before fixing; never touch a concurrent session's in-progress work](rules/attribute-build-failures-before-fixing-never.md) — **Guideline:** When a whole-project check (`npm run build`, typecheck) fails in this repo, attribute the errors **before** treating your own work as broken — an
- [Back up and dry-run the restore before any destructive bulk delete](rules/back-up-and-dry-run-the-restore-before-any.md) — **Guideline:** Before a destructive bulk DELETE against `te9_dev` (e.g. wiping a table like `feed_items`), run the three-step interlock — and prove the restore 
- [Brainstorm pacing: one idea + one grill question per turn, branch ledger](rules/brainstorm-pacing-one-idea-one-grill-question-per.md) — **Guideline:** In ideation/brainstorm sessions with this user, do **not** batch multiple questions or a big idea menu into one turn. Each turn carries **exactly
- [Check the index before committing; use pathspec-scoped commits in repos with pre-staged changes](rules/check-the-index-before-committing-use-pathspec.md) — **Guideline:** Before running `git commit` in any repo — especially auxiliary/external repos like `E:\skills.te9.dev` whose indexes accumulate unrelated pre-sta
- [Commit with explicit pathspec when unrelated staged files exist](rules/commit-with-explicit-pathspec-when-unrelated.md) — When the worktree holds staged files from earlier sessions (here, 69 wiki renames), always pass an explicit pathspec to `git commit` — a bare `git commit` swept
- [Corroborate product→repo matches with multi-signal checks; stars never validate homepage/npm links](rules/corroborate-product-repo-matches-with-multi-signal.md) — Guideline
- [Diagnose search misses stage-by-stage before tuning](rules/diagnose-search-misses-stage-by-stage-before.md) — Guideline
- [Every ?view=llm branch must render an LLM document — including no-parameter fallbacks](rules/every-view-llm-branch-must-render-an-llm-document.md) — **Guideline:** On any route honoring `?view=llm`, *every* code path — including the fallback branch where search params are absent — must return the LLM markdow
- [Guard min-content width on wrapping-sensitive text](rules/guard-min-content-width-on-wrapping-sensitive-text.md) — **Guideline**: wide monospace faces (Martian Mono is ~15px/char at 18px) and unbreakable tokens (repo-style titles like `owner/deepseek_ocr_app:`) set large **m
- [Instrument-grade design principles; avoid banned tells](rules/instrument-grade-design-principles-avoid-banned.md) — Guideline
- [Interview questions ship with lettered options plus a proceed/notes/add-your-own round](rules/interview-questions-ship-with-lettered-options.md) — **Guideline:** In any planning/design interview with this user (grill-docs-style P2 rounds, feature scoping, content-brainstorm triage), never pose open-ended q
- [Keep ?view=llm surfaces free of human UI chrome](rules/keep-view-llm-surfaces-free-of-human-ui-chrome.md) — **Guideline:** Any site-wide chrome added to `src/routes/+layout.svelte` — footers, mascots, banners, badges — must be **hidden on `?view=llm` surfaces**, so LL
- [OG endpoint assets must fail soft: lazy-read with try/catch, omit gracefully](rules/og-endpoint-assets-must-fail-soft-lazy-read-with.md) — **Guideline:** Any binary asset an OG/social-card renderer depends on (mascot PNG, fonts, future images) must be loaded **tolerantly**: a lazy (memoized) read w
- [Pool-then-rerank with graceful fallback for retrieval](rules/pool-then-rerank-with-graceful-fallback-for.md) — Guideline
- [Prepare and dry-run the rollback script before generating derived rows](rules/prepare-and-dry-run-the-rollback-script-before.md) — **Guideline:** When a bulk data mutation against `te9_dev` is committed for real (no rollback wrapper), write and dry-run-verify the undo script **before** gene
- [Probe responsive overflow programmatically; don't eyeball screenshots](rules/probe-responsive-overflow-programmatically.md) — **Guideline:** For any responsive change, verify overflow by measurement, not by looking at screenshots. Build (`npm run build`), serve `node build` on a known 
- [Redesign surfaces via the Gestalt diagnosis-then-map method](rules/redesign-surfaces-via-the-gestalt-diagnosis-then.md) — **Guideline:** When a redesign request lands ("make X read/enjoy better"), run the nine Gestalt principles (common region, closure, proximity, figure-ground, co
- [Reverse-engineer hosted component bundles into plain CSS, never add the dependency](rules/reverse-engineer-hosted-component-bundles-into.md) — **Guideline:** When a design reference is a hosted component bundle (21st.dev CDN, React component previews, similar), do **not** add the React dependency or po
- [Rewrite delimiter-dense code blocks wholesale via the write path](rules/rewrite-delimiter-dense-code-blocks-wholesale-via.md) — Guideline
- [Sanitize text at the embedding API boundary](rules/sanitize-text-at-the-embedding-api-boundary.md) — Guideline
- [Skip HTML sanitizer for server-owned LLM output; add one if untrusted input flows in](rules/skip-html-sanitizer-for-server-owned-llm-output.md) — When rendering model output as HTML on the client (e.g. ask-mode answers parsed
- [Style with semantic theme tokens only — never hardcode colors](rules/style-with-semantic-theme-tokens-only-never.md) — **Guideline:** Every color in components and raw CSS must reference the semantic theme tokens (`var(--canvas)`, `var(--ink)`, `var(--accent)`, …) — never hardco
- [Sweep every render path when renaming display vocabulary](rules/sweep-every-render-path-when-renaming-display.md) — **Guideline:** When renaming display vocabulary on a SvelteKit surface, sweep **every render path**, not just visible body copy: `<svelte:head><title>`, sr-only
- [Validate generated SQL inserts with a rollback-wrapped dry run against the live DB](rules/validate-generated-sql-inserts-with-a-rollback.md) — **Guideline:** Before declaring a generated/hand-written INSERT or migration SQL file ready to run, execute it against the real database inside a single `BEGIN;
- [Verify production runtime env vars before declaring a send pipeline armed](rules/verify-production-runtime-env-vars-before.md) — **Guideline:** Before declaring any external-send or API-integration pipeline operational (utobo email, Drum approval mails, The Digest sends, Voyage, chat prov
- [Verify the serving process on a test port before trusting smoke tests](rules/verify-the-serving-process-on-a-test-port-before.md) — **Guideline:** After any restart of a local `node build` preview server, verify what actually serves the test port `netstat -ano | findstr :<port>` (and, when a

### Learnings

- [21st.dev CDN preview pages inline the animation CSS inside the JS bundle, not the HTML](learnings/21st-dev-cdn-preview-pages-inline-the-animation.md) — When the user shares a component URL like `https://cdn.21st.dev/loading-ui/symmetric-wave/default/bundle.<id>.html`, the HTML page is just a **React bundle shel
- [adapter-node requires ORIGIN env var for CSRF protection](learnings/adapter-node-requires-origin-env-var-for-csrf.md) — When deploying SvelteKit with `@sveltejs/adapter-node`, requests with a mismatched `Host`/`Origin` header are rejected unless the `ORIGIN` environment variable
- [agentos-sdk.dev is a light warm-paper theme, not dark](learnings/agentos-sdk-dev-is-a-light-warm-paper-theme-not.md) — When extracting the design system from https://agentos-sdk.dev/, the `:root` CSS contains leftover shadcn dark-mode HSL variables (e.g. `--background: 240 10% 3
- [All human searches flow through /api/search](learnings/all-human-searches-flow-through-api-search.md) — The homepage search is a client-side fetch to `GET /api/search` (not a server load), so instrumenting that one endpoint covers all human searches. The homepage'
- [Analyzed metric 100%: analyzer fallback patch + what the metric actually counts](learnings/analyzed-metric-100-analyzer-fallback-patch-what.md) — Discovered 2026-11-06 while driving the homepage `analyzed` vital sign to 100%.
- [Await dotenv imports; anchor .env path](learnings/await-dotenv-imports-anchor-env-path.md) — Two failures when `missing-repos.js` (a plain Node script in `.archive/repo-scan/`) loaded `DATABASE_URL`, discovered 2026-11-06:
- [better-auth on SvelteKit adapter-node: zod4 + @opentelemetry/api must be installed](learnings/better-auth-on-sveltekit-adapter-node-zod4.md) — Two runtime crashes when deploying better-auth 1.7.18 in a SvelteKit @sveltejs/adapter-node build (2026-11-06):
- [Bluesky caches og:image aggressively — bump a ?v=N cache-bust on card URLs after redesigns](learnings/bluesky-caches-og-image-aggressively-bump-a-v-n.md) — **The incident (2026-11-07, commit `6b3aeb0`):** after the receipt-card redesign, the user pasted a Bluesky compose screenshot showing the **old card** (missing
- [Bluesky link-card cache is keyed by the shared URL — bust the share URL, not just og:image](learnings/bluesky-link-card-cache-is-keyed-by-the-shared.md) — **The mechanism (discovered 2026-11-07, commit `80cadc8`):** Bluesky's link-card cache is keyed by **the shared URL itself** (`/listings/2274791`), not by the `
- [Bookmark ingestion chain is gap-catching; archetypes classifier lives at src/lib/archetypes.ts](learnings/bookmark-ingestion-chain-is-gap-catching.md) — Discovered 2026-11-06 while processing the 522 synthetic repo rows end-to-end.
- [bookmarks table is a read-only mirror — the Raindrop→DB sync lives outside this repo](learnings/bookmarks-table-is-a-read-only-mirror-the-raindrop.md) — The gotcha
- [BrowserClaw owns IPv4 :9222; harness Chrome lands on IPv6 — discover CDP WS URL via curl, not undici fetch](learnings/browserclaw-owns-ipv4-9222-harness-chrome-lands-on.md) — Discovered 2026-11-03 while doing CDP-based visual QA of `.archive/digital-products-repos.html`:
- [check-active.js: "active" is user-defined as pushed within 30 days; --resplit re-splits cached data without API calls](learnings/check-active-js-active-is-user-defined-as-pushed.md) — **The fact (set 2026-11-06, user-defined):** for the digital-products-repos activity split, the user explicitly redefined **ACTIVE = last push within the last 3
- [Corpus schema facts: raindrop_created_at, analysis who/what/how/when fields, 1,320 messy categories](learnings/corpus-schema-facts-raindrop-created-at-analysis.md) — Discovered 2026-11-01 during the compendium-page design (facts homework before P2 interview).
- [Covered-month guard uses signals.month on the last published pulse](learnings/covered-month-guard-uses-signals-month-on-the-last.md) — Idempotency of the monthly slot required a third gate: the last published Pulse's `signals.month` must differ from the label of the month being covered. Pending
- [Dark theme token architecture: @theme inline + html.dark swap, no hardcoded oklch](learnings/dark-theme-token-architecture-theme-inline-html.md) — **The architecture (added 2026-11-06, commit c06dfe4):** theming works by swapping semantic vars on `html.dark`, not by `dark:` utilities.
- [Deliberately untracked paths: .archive/ is gitignored (holds .ghtoken); wave-loader-demo.html stays local-only](learnings/deliberately-untracked-paths-archive.md) — Discovered 2026-11-06 while committing/pushing the pipeline work (5 commits, `1ac2b8e..bbd94b1`).
- [Deploy verification via unique copy as probe](learnings/deploy-verification-via-unique-copy-as-probe.md) — To confirm Railway is serving the new build, grep production for copy that only exists in the new commit (e.g. `/feed/methodology?view=llm` returning new LLM-tw
- [docs/write-up-examples/ folder structure and standalone rendering](learnings/docs-write-up-examples-folder-structure.md) — The `docs/write-up-examples/` folder contains 18 files: `index.html` (directory of all 16 format examples grouped into families A single-listing / B cluster / C
- [Don't name a domain type Node in DOM-lib code — shadowing the global bites](learnings/don-t-name-a-domain-type-node-in-dom-lib-code.md) — With `lib.dom` in the tsconfig (SvelteKit default), declaring your own `interface Node` / `type Node` shadows the global DOM `Node`. Wherever both concepts touc
- [Driving html-video (nexu-io) headlessly to render a product video](learnings/driving-html-video-nexu-io-headlessly-to-render-a.md) — When using **html-video** (https://github.com/nexu-io/html-video) to render a video about this app:
- [Drizzle's sql tag expands JS arrays into a param tuple — not an array literal](learnings/drizzle-s-sql-tag-expands-js-arrays-into-a-param.md) — **The gotcha (2026-11-06, The Drum slice C):** interpolating a JS array into a drizzle `sql` template sends it as a list of separate bind parameters (a PG tuple
- [Drizzle's sql tag has no .json() — use explicit JSON.stringify(...)::jsonb casts](learnings/drizzle-s-sql-tag-has-no-json-use-explicit-json.md) — Discovered 2026-11-06 during The Drum slice A seed (`scripts/` feeding `feed_items` jsonb payloads).
- [Drum 24h cadence clock runs from the last draw — a manual redraw legitimately skips the next morning email](learnings/drum-24h-cadence-clock-runs-from-the-last-draw.md) — **The fact (established 2026-11-13 while answering "should I have gotten an email already?"):** the Drum approval-email cadence is a **24h clock measured from t
- [Drum prefers empty day over duplicate](learnings/drum-prefers-empty-day-over-duplicate.md) — When the no-repeat rule skips the reader's last-seen type and no other generator succeeds, the drum deliberately publishes nothing that day rather than a repeat
- [$env/dynamic/private breaks under plain tsx — use process.env in shared server modules](learnings/env-dynamic-private-breaks-under-plain-tsx-use.md) — SvelteKit's `$env/dynamic/private` is a **virtual module resolved only by the SvelteKit Vite pipeline**. Importing it from a standalone script run via `tsx` (e.
- [Explicit outer SELECT silently drops columns carried by CTE `scored.*`](learnings/explicit-outer-select-silently-drops-columns.md) — The gotcha
- [External crawler/analyzer lives at E:\te9.dev — analyzer requires crawled content, processes 100 rows/run newest-first](learnings/external-crawler-analyzer-lives-at-e-te9-dev.md) — Discovered 2026-11-06 while answering "where is the sync/analysis pipeline?" (user's best guess: `E:\te9.dev` — confirmed correct).
- [Extracted Svelte scoped CSS needs scope classes handled or standalone test harnesses match nothing](learnings/extracted-svelte-scoped-css-needs-scope-classes.md) — When extracting compiled Svelte CSS into a standalone test harness (e.g. a plain HTML file to screenshot), naive selector stripping breaks everything silently: 
- [Feed generators self-gate by returning null; rotation falls through](learnings/feed-generators-self-gate-by-returning-null.md) — Frequency control is implemented inside each generator: `walk.ts` returns `null` when <20 days since the last *published* walk, and the rotation's existing catc
- [Feed surfaces link synthetic negative-id listings — public listing routes must accept any integer id](learnings/feed-surfaces-link-synthetic-negative-id-listings.md) — **The coupling (found 2026-11-10, fixed in commit `e4ecd86`):** feed surfaces link `/listings/{id}` for their drawn items — Drum cards and The Walk — and 522 co
- [Fixed locally but never committed — verify HEAD bytes when prod diverges (OG font incident)](learnings/fixed-locally-but-never-committed-verify-head.md) — **The incident (2026-11-07, commit `faf3818`):** production Bluesky cards rendered with **all text missing** while the local working tree rendered fine. The rea
- [Generator gates can't guarantee calendar cadence — rotation must cooperate](learnings/generator-gates-can-t-guarantee-calendar-cadence.md) — A generator-level gate (the Walk pattern) alone can't make an item appear at a calendar boundary: `pulse` is slot 0 in `DEFAULT_TYPE_ORDER`, so with 10 types a 
- [Git Bash mangles /PID-style flags in taskkill — use //PID escaping and verify the port is freed](learnings/git-bash-mangles-pid-style-flags-in-taskkill-use.md) — Discovered 2026-11-06 while killing an orphaned preview server on port 3199 (exact-PID kill, per the global no-name-kill rule):
- [GitHub Actions cron is UTC-only — Amsterdam-local schedules drift an hour with DST](learnings/github-actions-cron-is-utc-only-amsterdam-local.md) — **The fact (found 2026-11-12 while retiming the drum draw):** GitHub Actions `schedule:` accepts cron expressions in **UTC only** — there is no timezone paramet
- [GitHub Actions invalid YAML: startup failure with zero jobs; the schedule silently never fires](learnings/github-actions-invalid-yaml-startup-failure-with.md) — **The gotcha (found 2026-11-09):** a `run:` value containing `Drum draw:` — a `colon+space` inside a plain (unquoted) YAML scalar — made `.github/workflows/feed
- [GitHub disables scheduled workflows after 60 days without commits — cron runs don't count](learnings/github-disables-scheduled-workflows-after-60-days.md) — GitHub automatically disables scheduled workflows after **60 days with no commits** to the repository. Scheduled (cron) runs do **not** count as activity — only
- [GitHub requires `workflow` scope on the token to push commits touching `.github/workflows/`](learnings/github-requires-workflow-scope-on-the-token-to.md) — A token with only `repo` (and `gist`, `read:org`) scopes cannot push a commit that modifies any file under `.github/workflows/`. GitHub rejects the push with a 
- [Gold accent fails WCAG AA contrast when used for chip/tag text](learnings/gold-accent-fails-wcag-aa-contrast-when-used-for.md) — Gotcha
- [gstatic css2 legacy-UA downloads are EOT files, not TTFs — pull real TTFs from the official repo](learnings/gstatic-css2-api-serves-ttf-urls-with-an-old-user.md) — The legacy user-agent trick against Google Fonts' css2 API returns URLs whose downloaded bytes are legacy EOT, not TTF — @resvg/resvg-js silently drops them and all text vanishes from the render. Commit TTFs pulled from the font's official GitHub repo and verify the sfnt magic (00 01 00 00) first.
- [Headless Chrome clamps window width (~500px) — "390px" screenshots are crops, not reflows](learnings/headless-chrome-clamps-window-width-500px-390px.md) — When doing responsive visual QA via headless-Chrome screenshots:
- [Headless-Chrome screenshots don't advance CSS animations — freeze frames with animation-play-state](learnings/headless-chrome-screenshots-don-t-advance-css.md) — When visually verifying CSS animations via headless-Chrome screenshots, letting the page "run" for a while (or relying on virtual time) does not reliably advanc
- [Homepage "analyzed" vital sign = analyzed/total ratio — bulk inserts regress it until the external analysis pass runs](learnings/homepage-analyzed-vital-sign-analyzed-total-ratio.md) — Discovered 2026-11-06 while diagnosing why https://productsear.ch/ showed `analyzed` = 81% (user reported the drop).
- [In a FROM list, JOIN binds tighter than comma — put set-returning functions last](learnings/in-a-from-list-join-binds-tighter-than-comma-put.md) — **The gotcha (2026-11-06, Ambition Path query):** when a FROM list mixes comma joins and explicit JOINs, Postgres parses the JOIN as binding tighter than the co
- [Interview brevity refinement: bare lettered options, no prose — "way too complex"](learnings/interview-brevity-refinement-bare-lettered.md) — **The refinement (2026-11-06, magazine-feed brainstorm round 2):** the lettered-options interview format from [[rules/interview-questions-ship-with-lettered-opt
- [LLM usage skill lives outside the repo (E:\skills.te9.dev\productsear.ch\SKILL.md) and must stay in sync](learnings/llm-usage-skill-lives-outside-the-repo-e-skills.md) — The fact
- [llmview.ts / skill-doc.ts template literals contain escaped backticks; multi-hunk edit calls are atomic](learnings/llmview-ts-skill-doc-ts-template-literals-contain.md) — Discovered 2026-11-06 while renaming compendium → collections across the LLM-view surfaces.
- [MCP server names in .pi/mcp.json forbid dots — name them with letters/digits/_/- only](learnings/mcp-server-names-no-dots.md) — The dot gotcha (found 2026-11-05): pi rejects MCP server names containing characters outside `[A-Za-z0-9_-]`. The project's `.pi/mcp.json` named its database se
- [Negative synthetic ids for manual bookmarks-table inserts (never collide with the external sync)](learnings/negative-synthetic-ids-for-manual-bookmarks-table.md) — **The convention (set 2026-11-06):** when manually inserting rows into `te9_dev.bookmarks` (normally an external-sync mirror), use **negative synthetic ids**: `
- [opacity-0 elements still occupy layout space — closed tipboxes caused 54px of phantom overflow](learnings/opacity-0-elements-still-occupy-layout-space.md) — Discovered 2026-11-06 while probing 54px of hidden horizontal overflow on 390px phones: the three closed tipboxes were hidden with `opacity: 0` but kept their f
- [pi reads project MCP config from .pi/mcp.json — root .mcp.json is ignored](learnings/pi-project-mcp-config-location.md) — The gotcha (found 2026-11-06 while debugging why `/mcp` showed no servers):
- [pi loads every standalone .md in .agents/skills/ as a skill named after its parent dir; slash commands live in .pi/prompts/](learnings/pi-skill-name-fallback-and-prompts-dir.md) — Two related facts about how pi loads project-level agent config, discovered 2026-11-06 while fixing a `commands` collision warning:
- [Postgres FTS "word too long" NOTICE for >2047-char tokens is harmless](learnings/postgres-fts-word-too-long-notice-for-2047-char.md) — When populating a `tsvector` / `search_tsv` column, Postgres may emit a NOTICE like:
- [postgres-js db.execute() returns rows directly, not { rows }](learnings/postgres-js-db-execute-returns-rows-directly-not.md) — When using Drizzle's postgres-js driver, `db.execute(sql\`...\`)` returns the **row array directly**, not an object with a `.rows` property (unlike the `pg`/nod
- [postgres-js double-encodes plain strings sent to jsonb — use sql.json()](learnings/postgres-js-double-encodes-plain-strings-sent-to.md) — When writing to a `jsonb` column through Drizzle's postgres-js driver using a raw `sql` template, passing a plain JS string makes postgres-js serialize it as a
- [Production runs Railway commits only — local uncommitted work is invisible on the live site](learnings/production-runs-railway-commits-only-local.md) — **Discovered 2026-11-06** when the user reported "I don't see an icon to log into the admin" on https://productsear.ch/:
- [Railpack (Railway build driver) requires a start command](learnings/railpack-railway-build-driver-requires-a-start.md) — Railpack is Railway's default build driver (v0.30.0 at time of writing). It infers the start command for a Node app by checking, in order:
- [Railway CLI sets env vars via the `variable set` subcommand — the --set flag is legacy](learnings/railway-cli-sets-env-vars-via-the-variable-set.md) — **The gotcha (found 2026-11-12 while wiring `DRUM_APPROVAL_SECRET` across environments):** on Railway CLI 5.x (5.62.1), setting env vars goes through the **`var
- [Raindrop→DB sync runs outside this repo; published page count sums all collections](learnings/raindrop-db-sync-runs-outside-this-repo-published.md) — **Architecture:** The `te9_dev.bookmarks` table (and `bookmark_content`, `bookmark_analysis`) is a **read-only mirror populated by an EXTERNAL Raindrop-sync pro
- [Relevance floor 0.45 sits exactly in the measured gap between noise and matches](learnings/relevance-floor-0-45-sits-exactly-in-the-measured.md) — `RELEVANCE_FLOOR = 0.45` in `src/lib/server/search.ts` is not a guess — it was calibrated (2026-11-01) against real rerank-2.5-lite score distributions using `s
- [Rename passes must update inbound links](learnings/rename-passes-must-update-inbound-links.md) — A prior session's filename-shortening pass renamed files but not inbound links, leaving stale long-filename links across entity pages (plus wrong `../../` depth
- [Search Demand Memo is the unique differentiator](learnings/search-demand-memo-is-the-unique-differentiator.md) — Of the 16 spotlight formats, only the Search Demand Memo (C3) can't be replicated by competitors — it's built from the `search_logs` table, which only this proj
- [Search logging must be fire-and-forget](learnings/search-logging-must-be-fire-and-forget.md) — Logging inserts into the search path follow the same contract as the existing `search_misses` insert: never awaited, never thrown into the caller — a logging fa
- [SELECT DISTINCT ... ORDER BY random() is illegal in Postgres](learnings/select-distinct-order-by-random-is-illegal.md) — **The rule:** with `SELECT DISTINCT`, every `ORDER BY` expression must appear in the select list. `random()` is not in the list, so Postgres rejects the query w
- [Site accent is #0021FF = oklch(0.468 0.303 264.2), 7.89:1 AA-safe](learnings/site-accent-is-0021ff-oklch-0-468-0-303-264-2-7-89.md) — The site-wide accent (set 2026-11-01) is `#0021FF`, expressed in the OKLCH token system as:
- [Site styling tokens live in src/app.css](learnings/site-styling-tokens-live-in-src-app-css.md) — The canonical design system for productsear.ch pages is extracted from `src/app.css`: Hanken Grotesk + Martian Mono fonts, OKLCH warm-paper palette, `#0021FF` a
- [Skill SKILL.md description must quote colons to avoid YAML nested-mapping errors](learnings/skill-skill-md-description-must-quote-colons-to.md) — In `.agents/skills/*/SKILL.md`, a plain-scalar `description:` value containing `: ` (colon-space — e.g. from embedded text like `Triggers:` or `Use when:`) caus
- [Splitting npm dependency versions: direct dep for the new, pinned deps nest auto](learnings/splitting-npm-dependency-versions-direct-dep.md) — When different versions of a package must coexist (npm hoists only ONE version to top-level node_modules), declare the newer one as a direct dependency — packag
- [Spotlight pipeline maps to existing stored fields](learnings/spotlight-pipeline-maps-to-existing-stored-fields.md) — Every spotlight structure can be drafted by an LLM from fields the corpus already stores (purpose/howToUse/whenToUse/analysis, embeddings, feed history) plus se
- [Stale orphan server on a test port makes fresh changes look missing — verify what serves the port first](learnings/stale-orphan-server-on-a-test-port-makes-fresh.md) — Discovered 2026-11-06 while verifying the new "last 30 days" homepage tile on a local production build:
- [Standalone tsx scripts hang after success — close the postgres pool or call process.exit()](learnings/standalone-tsx-scripts-hang-after-success-close.md) — Discovered 2026-11-06 while seeding The Drum (`feed-draw` seed script run via tsx).
- [Svelte 5: values captured in plain consts go stale across param navigation — use $derived](learnings/svelte-5-values-captured-in-plain-consts-go-stale.md) — A Svelte 5 component instance **persists across navigation** to the same route with different params (e.g. `/archive/page/2` → `/archive/page/3`). A plain `cons
- [Svelte script blocks terminate at a literal </script> — even in comments](learnings/svelte-script-blocks-terminate-at-a-literal.md) — **The gotcha (found 2026-11-10 while adding JSON-LD via a `JsonLd.svelte` head component):**
- [SvelteKit blocks $lib/server imports in client components — even for pure-data modules](learnings/sveltekit-blocks-lib-server-imports-in-client.md) — SvelteKit refuses `$lib/server/*` imports from client-side code (`+page.svelte`) at dev/build time — **even when the module contains no server dependencies at a
- [SvelteKit dev server does not populate process.env from .env — load dotenv yourself](learnings/sveltekit-dev-server-does-not-populate-process-env.md) — SvelteKit's Vite dev server does **not** populate `process.env` from your `.env` file. That is what the `$env/*` virtual modules are for. If your server modules
- [SvelteKit normalizes event.url for data requests — always early-return on event.isDataRequest in handle hooks](learnings/sveltekit-normalizes-event-url-for-data-requests.md) — **The gotcha (found 2026-11-01 while debugging a prod 500 on `/?view=llm`):** in a SvelteKit `handle` hook, `event.url` for a client-router data fetch (`/__data
- [synced_at runs ~4 days ahead of wall clock; sync rewrites all rows every pass](learnings/synced-at-runs-4-days-ahead-of-wall-clock-sync.md) — Discovered 2026-10-31 while answering "has the repo/db been updating lately?":
- [The Digest is deactivated at two layers (feature gate + disabled cron); re-arm procedure documented](learnings/the-digest-is-deactivated-at-two-layers-feature.md) — **The state (2026-11-09):** The Digest is deliberately deactivated at BOTH control layers, so no email can go out:
- [The Digest send pipeline verifies in stages — "no active subscribers" is the expected stop when armed but empty](learnings/the-digest-send-pipeline-verifies-in-stages.md) — **The behavior (verified 2026-11-06 after the operator added the utobo secrets):** `scripts/digest-send.ts` gates its send path in stages, and the *failure poin
- [The same port number can be live on IPv4 and IPv6 with different owners — hit 127.0.0.1 explicitly](learnings/the-same-port-number-can-be-live-on-ipv4-and-ipv6.md) — Discovered 2026-11-06 during the mobile-adaptation preview loop. On Windows, two different processes can simultaneously own the SAME port number on different st
- [The Walk is the only failure-proof drum type; The Floor starves silently](learnings/the-walk-is-the-only-failure-proof-drum-type.md) — Of the drum's 10 types, The Walk is the only generator with no LLM/external dependency — it's pure pgvector nearest-neighbor SQL, so it can never 503. All 5 LLM
- [Translucent overlays ghost background content — auto-opening drawers go canvas-solid](learnings/translucent-overlays-ghost-background-content.md) — Discovered 2026-11-07 while building the homepage system drawer (`src/routes/+page.svelte`, commit `9168e3d`).
- [Transparent-cutout QA: previews don't honor alpha — verify the alpha channel programmatically](learnings/transparent-cutout-qa-previews-don-t-honor-alpha.md) — When producing a transparent cutout of the [[product-search-mascot-illo-character-pack]] (or any character) for web use, the cutout engine warns of possible **m
- [TS interfaces lack implicit index signatures — type aliases have them](learnings/ts-interfaces-lack-implicit-index-signatures-type.md) — **The rule (hit 2026-11-06 in The Drum slice C):** a TypeScript `interface` is **not** assignable to `Record<string, unknown>` — `Index signature for type 'stri
- [Utobo API key provisioning: dashboard path, shown once, Send-only scope](learnings/utobo-api-key-provisioning-dashboard-path-shown.md) — **The how-to (settled 2026-11-06 while wiring The Digest's sends):** the utobo API key for `UTOBO_EMAIL_API_KEY` is created in the **email.utobo.com** dashboard
- [UTOBO_EMAIL_API_KEY was missing from the Railway runtime — local-send success masked the prod gap](learnings/utobo-email-api-key-was-missing-from-the-railway.md) — **The incident (2026-11-12, "Generate new produced no new approval email"):** The Drum approval send failed silently in production — Railway logs showed `[feed]
- [Vercel AI SDK v4 streamText exposes async textStream, not toReadableStream()](learnings/vercel-ai-sdk-v4-streamtext-exposes-async.md) — In AI SDK v4, `streamText(...)` exposes a **`textStream`** property (an async iterable of string chunks), not a `toReadableStream()` method. To stream a respons
- [Verify GoDaddy DNS writes by polling the authoritative nameservers — API writes are visible instantly](learnings/verify-godaddy-dns-writes-by-polling.md) — Discovered 2026-11-06 while setting up the utobo sending-domain records for productsear.ch via the GoDaddy Domains API:
- [Voyage free-tier rate limit (3 RPM / 10K TPM) blocks bulk backfill without a payment method](learnings/voyage-free-tier-rate-limit-3-rpm-10k-tpm-blocks.md) — Gotcha
- [Voyage rerank-2.5-lite has run-to-run rank variance (±2 positions)](learnings/voyage-rerank-2-5-lite-has-run-to-run-rank.md) — The gotcha
- [W2 rename playbook: 92-slug sweep touched 5 surfaces](learnings/w2-rename-playbook-92-slug-sweep.md) — Full cleanup of >50-char stems (2026-11-20) established this repo's rename playbook — every W2 fix must cover all five surfaces or links silently break:
- [Walk item URLs were already stored, only human renderer ignored them](learnings/walk-item-urls-were-already-stored-only-human.md) — Walk body items have carried `body.items[].url` in the DB all along (including the three live rows), but `+page.svelte` rendered `li.label` as plain text. The `
- [When LLM providers are down, the drum degenerates into consecutive Walk items](learnings/when-llm-providers-are-down-the-drum-degenerates.md) — **The fact (established 2026-11-18):** when the LLM drafting chain is down, The Drum's round-robin degenerates into **consecutive Walk items** — the same type d
- [wiki_note_* auto-converts wikilinks to relative links — cross-folder references need path-qualified slugs](learnings/wiki-note-auto-converts-wikilinks-to-relative.md) — Discovered 2026-11-06 while creating the [[utobo-email-transactional-email-service]] entity page and cross-linking it to the utobo sending-domain ADR in `docs/w
- [Wiki validator validates against HEAD, not the worktree](learnings/wiki-validator-validates-against-head.md) — The wiki link validator flags links against the committed (HEAD) tree. After an uncommitted rename wave exists on disk, 'stale link' errors may be false alarms
- [Wiping feed_items: due = max(created_at), rotation resets, empty state degrades gracefully](learnings/wiping-feed-items-due-max-created-at-rotation.md) — Discovered 2026-11-07 while wiping all Drum items and handing the surface back to the normal draw flow.
- [Write-up example corpus data](learnings/write-up-example-corpus-data.md) — Real database data grounds the 16 format examples: n8n saved July 2023 (comeback), Perplexica saved twice, ai-coding-agent saves grew 3 (2022) → 492 (2026), day

### Preferences

- [Suggested v1 spotlight starting five](preferences/suggested-v1-spotlight-starting-five.md) — Starting set: Teardown, Head-to-Head Comparison, Ranked Listicle, State-of-the-Archetype Report, Search Demand Memo — chosen so no two overlap in job or length.
<!-- wiki-nav:end -->

An [OKF](https://github.com/earendil-works/okf) bundle documenting this project.

- [Overview](./overview.md) — What this project contains and its structure
- [File tree](./architecture/file-tree.md) — Complete project file listing
- [Glossary](./glossary.md) — Key terms for this project
- [Decisions](./decisions/) — Major decisions and direction shifts (ADRs)
- [Rules](./rules/) — Reusable heuristics, guidelines, and conventions
- [Pages](./pages/) — Concepts, entities, and artifacts of this project
- [Learnings](./learnings/) — Captured learnings and insights
- [Preferences](./preferences/) — Captured preferences and conventions
