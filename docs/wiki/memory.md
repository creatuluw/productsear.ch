---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture and global patterns — newest first.
The actual files live in the wiki subfolders; follow the links (clickable in /wiki).
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-02T11:31:16.717Z.

## Recent Decisions

- [Resolve visual identity — distinct editorial target, reached via a design-variant pass](decisions/resolve-visual-identity-variant-pass.md) — Resolve targets a distinct editorial identity (magazine/blog reading experience) inside the site's token system, but the base build ships on… (2026-12-02)
- [Suggest intake is defended twice — mechanical intake defenses + owner approval via the digest; suggestions carry archetypes](decisions/resolve-suggest-defended-twice.md) — Reader suggestions are gated by mechanical intake defenses (rate limiting, honeypot, length caps, filtering) plus owner approval before they… (2026-12-02)
- [Digest lands Friday; approved articles publish Mondays — approval gates, schedule preferred](decisions/resolve-digest-friday-publish-mondays.md) — The weekly digest cockpit lands Friday afternoon; the owner's approve click is the only publish gate, and approved-and-waiting fresh article… (2026-12-02)
- [Synopsis ballot is reader-driven with machine top-up; reader-sourced topics are credited in the article](decisions/resolve-ballot-reader-driven.md) — Suggest submissions auto-become synopsis-ballot candidates (deduped against past articles); the LLM tops up from corpus signals only when su… (2026-12-02)
- [Structure confirmed at five tabs — your take is the grilling prompt tab, Suggest is the single reader webform](decisions/resolve-five-tabs-confirmed.md) — Owner retracts the turn-8 "your take = webform" reading; the original five-tab structure stands. Your take is the copy-paste grilling prompt… (2026-12-02)
- [Old styling kept; home page is two-state: catalog hero morphs into the original instrument on search](decisions/old-styling-kept-home-page-is-two-state-catalog-hero-morphs-.md) — **Context.** After one day on "the drafting table" styling (cool paper, orange accent, hard corners, white header) the owner reverted it: **… (2026-12-02)
- [Your take prompt embeds a self-contained grilling protocol](decisions/resolve-your-take-protocol-embedded.md) — The stored "your take" prompt carries a condensed interview/spec protocol inline, self-contained and fetch-free, condensed from the grill-wi… (2026-12-02)
- [Reader-driven topic sourcing with explicit reader credit](decisions/reader-driven-topic-sourcing.md) — Weekly ballot topics are sourced from readers (with machine top-up), rather than being generated purely by the owner or algorithm. Reader-so… (2026-12-02)
- [Your take prompt derived at publish time and stored with the article](decisions/resolve-your-take-stored.md) — The drafting LLM derives the "your take" grilling prompt during drafting; the owner reviews and edits it on the draft surface before approva… (2026-12-02)
- [Home/search redesigned to "the catalog" on "the drafting table" styling with white header](decisions/home-search-redesigned-to-the-catalog-on-the-drafting-table-.md) — **Context.** A variate session (2026-12-02) put three layout takes and three styling takes in front of the owner as live variants on `src/ro… (2026-12-02)
- [Resolve launches as a standalone soft-launch surface — /resolve + /resolve.xml, nav-hidden](decisions/resolve-launches-as-soft-launch-surface-nav-hidden.md) — Resolve ships at a standalone /resolve hub with its own RSS feed, included in sitemap and llms.txt but without a nav entry until the format … (2026-12-02)
- [Your take collapses into reader webform; article Suggestions absorbed](decisions/your-take-webform-retracted.md) — User redefined "your take" as a reader-facing webform (solution ideas + future-article problems). This collides with the settled tab structu… (2026-12-02)
- [Tab-2 picks are search-proposed with owner veto; the draft records a reasoning trail on a management surface](decisions/resolve-tab2-hybrid-picks.md) — Solution-path picks are proposed by corpus searches the drafting agent runs, the owner edits them on a draft page, and the draft stores a re… (2026-12-02)
- [Resolve gets fresh dedicated tables, not feed_items reuse](decisions/resolve-fresh-tables-not-feed-items.md) — Context (2026-12-02)
- [Resolve drafting runs in the Railway deployment; skills ride a Railway volume, never the public repo](decisions/resolve-drafting-runs-in-railway-volume.md) — Resolve drafting runs inside the Railway deployment; the te9-writing/unslop/grill-with-docs skills ride a Railway volume synced from the own… (2026-12-02)

## Active Rules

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
- [Corroborate product→repo matches with multi-signal checks; stars never validate homepage/npm links](rules/corroborate-product-repo-matches-with-multi-signal.md) — Guideline (2026-11-03)
- [Sweep every render path when renaming display vocabulary](rules/sweep-every-render-path-when-renaming-display.md) — **Guideline:** When renaming display vocabulary on a SvelteKit surface, sweep **every render path**, not just visible body copy: `<svelte:he… (2026-11-03)
- [Keep ?view=llm surfaces free of human UI chrome](rules/keep-view-llm-surfaces-free-of-human-ui-chrome.md) — **Guideline:** Any site-wide chrome added to `src/routes/+layout.svelte` — footers, mascots, banners, badges — must be **hidden on `?view=ll… (2026-11-01)
- [Reverse-engineer hosted component bundles into plain CSS, never add the dependency](rules/reverse-engineer-hosted-component-bundles-into.md) — **Guideline:** When a design reference is a hosted component bundle (21st.dev CDN, React component previews, similar), do **not** add the Re… (2026-11-01)
- [Every ?view=llm branch must render an LLM document — including no-parameter fallbacks](rules/every-view-llm-branch-must-render-an-llm-document.md) — **Guideline:** On any route honoring `?view=llm`, *every* code path — including the fallback branch where search params are absent — must re… (2026-11-01)
- [Rewrite delimiter-dense code blocks wholesale via the write path](rules/rewrite-delimiter-dense-code-blocks-wholesale-via.md) — Guideline (2026-11-01)
- [Guard min-content width on wrapping-sensitive text](rules/guard-min-content-width-on-wrapping-sensitive-text.md) — **Guideline**: wide monospace faces (Martian Mono is ~15px/char at 18px) and unbreakable tokens (repo-style titles like `owner/deepseek_ocr_… (2026-11-01)
- [Diagnose search misses stage-by-stage before tuning](rules/diagnose-search-misses-stage-by-stage-before.md) — Guideline (2026-11-01)

## Preferences & Conventions

- [Suggested v1 spotlight starting five](preferences/suggested-v1-spotlight-starting-five.md) — Starting set: Teardown, Head-to-Head Comparison, Ranked Listicle, State-of-the-Archetype Report, Search Demand Memo — chosen so no two overl… (2026-11-19)

## Recent Learnings — development patterns

- [Repo carries dirty files from other parallel sessions](learnings/repo-dirty-files-parallel-sessions.md) — The working tree contains changes from multiple concurrent sessions: `src/app.css` and the layout were reverted to git HEAD to restore the o… (2026-12-02)
- [Home page is a two-state design: hero init morphing to classic search results](learnings/home-page-is-a-two-state-design-hero-init-morphing-to-classi.md) — `src/routes/+page.svelte` keeps the catalog hero (promise headline, centered boxed search, example pills) as the init state. The *same* inpu… (2026-12-02)
- [Resolve publishing model: approvals gate, Monday preferred](learnings/resolve-publish-monday-preferred.md) — Publishing of `/resolve` articles is governed by the owner's approvals process: an article cannot be published until its approvals are met. … (2026-12-02)
- [Weekly digest doubles as moderation approval cockpit](learnings/digest-doubles-as-moderation-cockpit.md) — The digest now serves two roles: metrics/report plus moderation queue. Pending suggestions appear in the digest for approval, with signed ap… (2026-12-02)
- [Spam intake now gates article content, not just the digest](learnings/spam-intake-gates-articles-now.md) — Because reader submissions feed the weekly ballot directly, a spam wave pollutes both the ballot and the published digest/articles. This was… (2026-12-02)
- [--header-bg semantic token for themable header](learnings/header-bg-semantic-token-for-themable-header.md) — The sticky header in `+layout.svelte` consumes a new semantic token `--header-bg` as `bg-header-bg/90` with backdrop blur — never a hardcode… (2026-12-02)
- [Tab structure decision blocks submissions schema design](learnings/tab-structure-blocks-schema.md) — The `article_suggestions` schema (one table vs. two, `kind` field), reader surfaces, and digest surfacing logic all remain blocked until the… (2026-12-02)
- [Browser defaults to dark color-scheme preference](learnings/browser-defaults-to-dark-color-scheme-preference.md) — The browser skill emulates a dark preferred color scheme by default, so screenshots render the dark theme unless light preference is explici… (2026-12-02)
- [Heredocs truncate when writing variant bodies](learnings/heredocs-truncate-when-writing-variant-bodies.md) — Large heredoc writes to `.variate/` variant bodies got mangled/truncated mid-content. Reliable pattern: write the body with the write tool, … (2026-12-02)
- [Variate card sidecar fails in sandbox (exit 3)](learnings/variate-card-sidecar-fails-in-sandbox-exit-3.md) — The `.variate` flip-card sidecar cannot start in this environment (exit 3, sandbox-blocked). Variant switching still works fully — the user … (2026-12-02)
- [resolve public-surface decision pending: soft launch recommended](learnings/resolve-soft-launch-posture-pending.md) — The Griller recommendation for resolve's launch posture is option (b): standalone `/resolve` route with its own RSS, sitemap, and llms.txt d… (2026-12-02)
- [Public repo blocks committing proprietary te9-writing skill](learnings/public-repo-blocks-proprietary-writing-skills.md) — The repo is **public**, and the `te9-writing` skill carries a Proprietary license containing the user's full personal style profile (`my-wri… (2026-12-02)
- [Local-only skills block CI-based generation](learnings/local-only-skills-block-ci-based-generation.md) — `te9-writing` (voice profile + deterministic `lint.mjs` linter requiring Node 20+) and `unslop` live only on `E:\skills.te9.dev\` — unreadab… (2026-12-02)
- [Drum's deactivation shapes resolve's ops model](learnings/drum-s-deactivation-shapes-resolve-s-ops-model.md) — The Drum (previous daily generation pipeline) was deactivated because daily generation plus approval email gates were too much maintenance. … (2026-12-02)
- [grill-with-docs skill is a thin dispatcher](learnings/grill-with-docs-skill-is-a-thin-dispatcher.md) — `E:\skills.te9.dev\grill-with-docs\SKILL.md` is not a monolithic prompt: it dispatches by calling the Skill tool twice, once for 'grilling' … (2026-12-02)
- [Two-layer deactivation pattern for periodic features](learnings/two-layer-deactivation-pattern.md) — House precedent (Digest, then Drum): layer 1 is a master settings gate in the DB (`feed_settings.enabled`) so code stays deployed and revers… (2026-12-02)
- [Deactivating a feature touches agent-facing surfaces too](learnings/deactivating-a-feature-touches-agent-surfaces.md) — The llms.ts markdown dispatcher serves hook content *before* routes run, so any feature gate on routes must also be applied there, plus llms… (2026-12-02)
- [Deploy verification via unique copy as probe](learnings/deploy-verification-via-unique-copy-as-probe.md) — To confirm Railway is serving the new build, grep production for copy that only exists in the new commit (e.g. `/feed/methodology?view=llm` … (2026-11-25)
- [W2 rename playbook: 92-slug sweep touched 5 surfaces](learnings/w2-rename-playbook-92-slug-sweep.md) — Full cleanup of >50-char stems (2026-11-20) established this repo's rename playbook — every W2 fix must cover all five surfaces or links sil… (2026-11-25)
- [Rename passes must update inbound links](learnings/rename-passes-must-update-inbound-links.md) — A prior session's filename-shortening pass renamed files but not inbound links, leaving stale long-filename links across entity pages (plus … (2026-11-25)

## Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions. (2026-11-10)

## Global Patterns

- [Resolve weekly publishing rhythm](pages/concepts/resolve-weekly-publishing-rhythm.md) — The content pipeline follows a fixed weekly cycle: ballots open early in the week, drafting happens midweek, the Friday digest is where revi… (2026-12-02)
- [Resolve weekly post format](pages/concepts/resolve-weekly-post-format.md) — Resolve is a weekly article structured as five tabs: (1) intro + synopsis of a problem, (2) solution paths drawing on packages/articles from… (2026-12-02)
- [Spotlight write-up format taxonomy](pages/concepts/spotlight-write-up-format-taxonomy.md) — Editorial catalog of 16 write-up structures in 4 families for promoting database listings: A) single-listing (Teardown, First-Run Guide, Cur… (2026-11-19)
- [Search and LLM discovery layer](pages/concepts/search-and-llm-discovery-layer.md) — The site-wide layer that makes productsear.ch findable and legible to three machine audiences — search-engine crawlers, AI answer-engine cra… (2026-11-10)
- [LLM content negotiation](pages/concepts/llm-content-negotiation.md) — What is it? (2026-11-06)
- [URL-driven search state](pages/concepts/url-driven-search-state.md) — What is it? (2026-08-25)
- [Hybrid search via Reciprocal Rank Fusion](pages/concepts/hybrid-search-via-reciprocal-rank-fusion.md) — What is it? (2026-07-03)

<!-- wiki-memory:end -->
