---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture — newest first.
The actual files live in the wiki subfolders; follow the links.
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-28T20:39:47.599Z.

## Recent Decisions

- [Agent guard: in-app tar pits, probe logging and /admin/guard report](decisions/agent-guard-in-app-tar-pits-probe-logging-and-admin-guard-re.md) — Decision (2026-12-28) (2026-12-28)
- [Blog moves natively into productsear.ch — /blog, /blog/posts/[slug], full cutover from Brainer](decisions/blog-moves-natively-into-productsear-ch-blog-blog-posts-slug.md) — **Status:** Accepted (2026-12-22). Supersedes [Blog stays on Brainer subdomain](../decisions/blog-stays-on-brainer-subdomain-blog-is-a-308-h… (2026-12-22)
- [Blog moves in-house to productsear.ch/blog](decisions/blog-moves-in-house-to-productsear-ch-blog.md) — productsear.ch takes back `/blog` from the empty Brainer subdomain instead of keeping it external. Posts are markdown in the repo (`src/cont… (2026-12-22)
- [Full cutover: remove legacy Brainer/blog-subdomain logic in one pass](decisions/full-cutover-remove-legacy-brainer-blog-subdomain-logic-in-o.md) — Q14 was settled in favor of an immediate, complete cutover rather than a parallel-run or staged migration. All previous-version logic — incl… (2026-12-22)
- [Blog cover spec: 1200×630 editorial images, no baked-in text](decisions/blog-cover-spec-1200-630-editorial-images-no-baked-in-text.md) — Settled (Q13) that blog covers are **1200×630** brand-consistent editorial images with **no baked-in text** — the title/heading is composed … (2026-12-22)
- [Blog post visibility resolved at request time (published !== false && date <= now)](decisions/blog-post-visibility-resolved-at-request-time-published-fals.md) — Q12 settled for the phygital blog: a post is public only when `published !== false` **and** its `date` is <= now, and that check happens at … (2026-12-22)
- [/blog is a separate editorial surface in v1](decisions/blog-is-a-separate-editorial-surface-in-v1.md) — For v1, `/blog` stays a standalone editorial surface: posts are **not** indexed by search or Ask, and they do **not** get homepage cards. Th… (2026-12-22)
- [Blog ships the full discovery surface set](decisions/blog-ships-the-full-discovery-surface-set.md) — Settled (Q10): the `/blog` surface ships with a complete discovery set rather than a minimal one — `/blog/feed.xml` (RSS), sitemap and `llms… (2026-12-22)
- [Blog nav pill ships live with no feature flag](decisions/blog-nav-pill-ships-live-with-no-feature-flag.md) — Settled in Q9: the `blog` pill goes into the main nav immediately at launch — no feature flag, no staged rollout — and v1 must seed at least… (2026-12-22)
- [Blog adopts reading-first editorial layout on shared instrument-grade tokens](decisions/blog-adopts-reading-first-editorial-layout-on-shared-instrum.md) — Q8 is settled: native `/blog` uses a **reading-first editorial layout** built on the shared **instrument-grade design tokens and app shell**… (2026-12-22)
- [Blog post page v1 scope: mirror reference set, no ToC/related/comments](decisions/blog-post-page-v1-scope-mirror-reference-set-no-toc-related.md) — For `/blog/posts/[slug]`, the recommended v1 scope mirrors the reference post page: title, date, optional updated date, reading time, tag/ca… (2026-12-22)
- [/blog index is a filtered list, no search or pagination yet](decisions/blog-index-is-a-filtered-list-no-search-or-pagination-yet.md) — `/blog` renders a reverse-chronological list of published posts showing title, description, date, and tags, with client-side category and ta… (2026-12-22)
- [Blog post frontmatter mirrors the reference schema](decisions/blog-post-frontmatter-mirrors-the-reference-schema.md) — Blog posts use the same frontmatter shape as the reference site: `title`, `description`, `date`, optional `updated`/`image`/`author`, plus `… (2026-12-22)
- [Blog posts are repo markdown, bundled at build time](decisions/blog-posts-are-repo-markdown-bundled-at-build-time.md) — **Settled in Q3, recorded as [ADR 0002](../../adr/0002-blog-posts-are-repo-markdown.md).** Blog posts live as markdown files in the reposito… (2026-12-22)
- [Blog routing: /blog front, posts at /blog/posts/[slug]](decisions/blog-routing-blog-front-posts-at-blog-posts-slug.md) — The blog front page lives at `/blog`, and every individual post lives under `/blog/posts/<slug>` — the user asked for all post URLs to be ne… (2026-12-22)

## Active Rules

- [Blog-writing skill must be self-contained and served as plain text](rules/blog-writing-skill-must-be-self-contained-and-served-as-plai.md) — When the blog-writing skill is created, it must be self-contained (it inlines the `writing-like-patrick` voice guidance rather than requirin… (2026-12-22)
- [Settle product terminology in the CONTEXT.md glossary as questions close](rules/settle-product-terminology-in-the-context-md-glossary-as-que.md) — When an open question resolves a naming or scope ambiguity (e.g. what "Blog" means), record the term in the `CONTEXT.md` glossary before mov… (2026-12-22)
- [Don't raise the global distance floor to fight noise — use a suspicious-query gate](rules/don-t-raise-the-global-distance-floor.md) — Sweeping relevance floors showed raising the global threshold is the wrong lever: noise spans all distance bands (0.625–0.803 vs legit max 0… (2026-12-13)
- [Verify Svelte 5 reactivity on chart props](rules/verify-svelte-5-reactivity-on-chart-props.md) — When passing graph/simulated data into LayerChart components, capture props into `$derived` structures rather than module-level constants — … (2026-12-13)
- [Never graph all listings as network-graph nodes](rules/never-graph-all-listings-as-network-graph-nodes.md) — AnyChart's SVG force layout chokes and becomes unreadable at 5k+ nodes. Always aggregate to ~30 archetype hubs with co-occurrence edges (pai… (2026-12-13)
- [Verify CSS fixes with a real CDP click, not specificity reasoning](rules/verify-css-fixes-with-a-real-cdp-click.md) — When a style fix 'should' win on specificity, don't trust source inspection or computed-style reasoning — deploy and drive the real page. Pr… (2026-12-03)
- [Text input overflow cap computed from line-height, not magic number](rules/text-input-overflow-cap-from-line-height.md) — For auto-growing text inputs, set `overflow-y: hidden` by default and derive the max-height cap from actual `line-height + padding` (here ex… (2026-12-03)
- [Use scrollHeight-based auto-grow for expanding inputs](rules/scrollheight-based-auto-grow-for-expanding-inputs.md) — When a text field must grow with content: swap `<input>` for `<textarea>`, set height from `scrollHeight` on every `input` and `focus` event… (2026-12-03)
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

## Preferences & Conventions

- [Blog images must be generated with phygital](preferences/blog-images-must-be-generated-with-phygital.md) — User-stated requirement: blog images are to be generated with `E:\plugins.monster\phygital` rather than sourced externally. This applies to … (2026-12-22)
- [Suggested v1 spotlight starting five](preferences/suggested-v1-spotlight-starting-five.md) — Starting set: Teardown, Head-to-Head Comparison, Ranked Listicle, State-of-the-Archetype Report, Search Demand Memo — chosen so no two overl… (2026-11-19)

## Recent Learnings — development patterns

- [prettier --write on .svelte files fails environment-wide in this repo](learnings/prettier-write-on-svelte-files-fails-environment-wide-in-thi.md) — Running `npx prettier --write <file>.svelte` in this repo (Windows, prettier v3 + prettier-plugin-svelte as of 2026-12-28) fails with `TypeE… (2026-12-28)
- [tarpits.ai as honeypot option](learnings/tarpits-ai-as-honeypot-option.md) — [tarpits.ai](https://tarpits.ai/) (Eye Security) generates trap files/folders for websites that waste autonomous AI pentest agents' resource… (2026-12-28)
- [blog.productsear.ch is served via 301 from the main app](learnings/blog-productsear-ch-is-served-via-301-from-the-main-app.md) — Rather than a separate deployment, the app's `hooks.server.ts` handles the blog subdomain with a 301 redirect to `productsear.ch/blog` (repl… (2026-12-22)
- [Blog publication rule enforced at request time](learnings/blog-publication-rule-enforced-at-request-time.md) — Posts are gated in code as `published !== false && date <= now`, evaluated when a request is served (not at build time), so draft posts can … (2026-12-22)
- [Shipping repo content with adapter-node: import.meta.glob raw, not fs](learnings/shipping-repo-content-with-adapter-node-import-meta-glob-raw.md) — **Discovered 2026-12-22 while building the native blog:** (2026-12-22)
- [import.meta.glob raw bundling is build-safe with adapter-node](learnings/import-meta-glob-raw-bundling-is-build-safe-with-adapter-nod.md) — Content loaders can read files at build time via `import.meta.glob` with `query: '?raw'` rather than reading from disk at runtime; this work… (2026-12-22)
- [Skill source lives in src/content/blog, not .agents/](learnings/skill-source-lives-in-src-content-blog-not-agents.md) — `.agents/` is gitignored, so committed skill single-sources go in `src/content/blog/skill.md` instead — bundled, self-contained, and version… (2026-12-22)
- [LLM-view URL convention uses two params](learnings/llm-view-url-convention-uses-two-params.md) — The llm twin of a page is addressed with both `raw=1` and `view=llm` params — testing with only one param is a known failure mode. Remember … (2026-12-22)
- [Trailing slash requirement for skill routes](learnings/trailing-slash-requirement-for-skill-routes.md) — The skill route requires `trailingSlash = 'always'` in the page options, otherwise the route fails the smoke test. SvelteKit routes serving … (2026-12-22)
- [Blog visibility and cover conventions](learnings/blog-visibility-and-cover-conventions.md) — Posts are public only when `published !== false && date <= now` — scheduling is evaluated at build time from frontmatter, no runtime gating.… (2026-12-22)
- [Blog nav visibility is flagless — content-as-code vs Resolve's DB soft-launch flag](learnings/blog-nav-visibility-is-flagless-content-as-code-vs-resolve-s.md) — The main nav already carries a `blog` pill pointing at the external `https://blog.productsear.ch`; native `/blog` replaces that href in the … (2026-12-22)
- [CONTEXT.md reserves "blog" for Resolve — naming collision risk](learnings/context-md-reserves-blog-for-resolve-naming-collision-risk.md) — `CONTEXT.md` defines **Resolve** as "the weekly problem-blog feature" and explicitly says to avoid the word *blog* when referring to it. Res… (2026-12-22)
- [Reusable route infrastructure to model a new /blog content route on](learnings/reusable-route-infrastructure-to-model-a-new-blog-content-ro.md) — Before writing any blog code, note the building blocks the app already has: the `?view=llm` LLM-twin pattern, sitemap and RSS builders, desi… (2026-12-22)
- [No native /blog route exists; the 308 hand-off preempts ?view=llm negotiation](learnings/no-native-blog-route-exists-the-308-hand-off-preempts-view-l.md) — As of this recon, productsear.ch still has no `/blog` or `/blog/[slug]` route. Blog traffic is diverted to Brainer by a 308 issued in `src/h… (2026-12-22)
- [E:\patrick.te9.nl is the reference markdown-blog pattern to mirror](learnings/e-patrick-te9-nl-is-the-reference-markdown-blog-pattern-to-m.md) — The user already has a markdown blog in `E:\patrick.te9.nl` and wants "kind of the same pattern" in the productsearch app under `/blog`. Tha… (2026-12-22)
- [grill-docs plugin powers pre-build scoping for new features](learnings/grill-docs-plugin-powers-pre-build-scoping-for-new-features.md) — The user's grilling plugin lives at `E:\plugins.monster\grill-docs` and exposes a `grill-with-docs` skill. Its working style is: ask **one q… (2026-12-22)
- [Some popular agent repos are simply missing from the corpus](learnings/some-popular-agent-repos-are-simply-missing-from-the-corpus.md) — Aider, goose, and opencode (as repo URLs) were not retrievable on some queries because the listings themselves may not exist in the DB — a r… (2026-12-22)
- [Duplicate listing URLs with query params occupied duplicate result slots](learnings/duplicate-listing-urls-with-query-params-occupied-duplicate.md) — The pool contained near-duplicate URLs differing only by query params/fragments (e.g. `openai/symphony` vs `openai/symphony?ref=dailydev`), … (2026-12-22)
- [Broad queries saturated the old 100-doc pool](learnings/broad-queries-saturated-the-old-100-doc-pool.md) — For broad queries like 'agent harness', the 'strong' count capped at exactly 100 — the effective visible surface (top 20) was a rerank-noise… (2026-12-22)
- [Side truncation was the real search bottleneck, not rerank](learnings/side-truncation-was-the-real-search-bottleneck-not-rerank.md) — In `src/lib/server/search.ts` hybrid search, the per-side top-100 truncation (SIDE_K) dropped candidates at vec-rank 100–300 *before* RRF fu… (2026-12-22)

## Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions. (2026-11-10)

## Global Patterns

- [Agent misbehavior logging design](pages/concepts/agent-misbehavior-logging-design.md) — Planned design for detecting and resolving unwanted agent traffic. A single `agent_events` table (Postgres, te9_dev) written from `hooks.ser… (2026-12-28)
- [Validity gate for article selections](pages/concepts/validity-gate-for-article-selections.md) — A shortlist is `valid=true` only if ≥4 items score fit >6/10; otherwise the article is invalid and blocked from proceeding. Demonstrated liv… (2026-12-02)
- [Resolve weekly publishing rhythm](pages/concepts/resolve-weekly-publishing-rhythm.md) — The content pipeline follows a fixed weekly cycle: ballots open early in the week, drafting happens midweek, the Friday digest is where revi… (2026-12-02)
- [Resolve weekly post format](pages/concepts/resolve-weekly-post-format.md) — Resolve is a weekly article structured as five tabs: (1) intro + synopsis of a problem, (2) solution paths drawing on packages/articles from… (2026-12-02)
- [Spotlight write-up format taxonomy](pages/concepts/spotlight-write-up-format-taxonomy.md) — Editorial catalog of 16 write-up structures in 4 families for promoting database listings: A) single-listing (Teardown, First-Run Guide, Cur… (2026-11-19)
- [Search and LLM discovery layer](pages/concepts/search-and-llm-discovery-layer.md) — The site-wide layer that makes productsear.ch findable and legible to three machine audiences — search-engine crawlers, AI answer-engine cra… (2026-11-10)
- [LLM content negotiation](pages/concepts/llm-content-negotiation.md) — What is it? (2026-11-06)
- [URL-driven search state](pages/concepts/url-driven-search-state.md) — What is it? (2026-08-25)
- [Hybrid search via Reciprocal Rank Fusion](pages/concepts/hybrid-search-via-reciprocal-rank-fusion.md) — What is it? (2026-07-03)

<!-- wiki-memory:end -->
