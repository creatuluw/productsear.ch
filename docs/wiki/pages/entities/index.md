# Entities

- [JsonLd.svelte component](./jsonld-svelte-component.md) - `src/lib/components/JsonLd.svelte` — a head component that renders a schema.org JSON-LD `<script type="application/ld+json">` block from server-owned data.
- [llms.txt agent index](./llms-txt-agent-index.md) - `/llms.txt` — the curated, llmstxt.org-convention index of productsear.ch for LLMs and AI agents, generated at request time with live corpus stats so agents alw
- [Dynamic XML sitemap endpoint](./dynamic-xml-sitemap-endpoint.md) - `/sitemap.xml` — the dynamic XML sitemap serving the **hub URLs** of productsear.ch: 6 static surfaces + all 30 archetype collections = **36 URLs**. Listing pag
- [The Drum feed](./the-drum-feed.md) - **The Drum** is productsear.ch's corpus-narrated magazine feed — a machine-drafted, human-gated stream of 11 item types — 10 drawing today — published on a **da
- [Drum email approval pipeline](./drum-email-approval-pipeline.md) - **The Drum email approval pipeline** — the code path that turns every drum draw into a **draft first, decision second**: the drawn card is emailed to the owner
- [Search logging (search_logs)](./search-logging-search-logs.md) - What it is
- [Drum pipeline (deactivated)](./drum-pipeline-deactivated.md) - Prior content-generation infrastructure that ran generators in GitHub Actions / Railway cron. Its repo-obituaries feature was deferred because it couldn't read
- [Variate gallery backup at .work/variate-2026-12-02/shots/](./variate-gallery-backup-at-work-variate-2026-12-02.md) - All gallery screenshots plus shots of every round-A/B variant (including rejected ones: console, two-pane, phosphor console, print shop) are preserved at `.work
- [Resolve content pipeline](./resolve-content-pipeline.md) - New feature surface at `/resolve` (soft-launched, nav-hidden). Weekly loop: Monday ballot email (5 synopses) → click → background LLM draft (te9-writing + unslo
- [Resolve selection funnel (three-stage shortlist algorithm)](./resolve-selection-funnel-three-stage-shortlist.md) - The resolve feature's tab-2 selection is now a three-stage funnel: (1) mechanical recall — LLM derives 4 queries run through hybrid search (embeddings + full-te
- [Shortlist review stage (/admin/resolve candidates section)](./shortlist-review-stage-admin-resolve-candidates.md) - A new owner review gate sits between the selection funnel and drafting: shortlist email → admin candidates section shows the case frame, analyst picks (fit badg
- [resolve_posts article selection schema](./resolve-posts-article-selection-schema.md) - Each article row stores: `article_tags` (text[], the article↔item collection key), `candidates` jsonb ({frame, picked[] with listing_id/fit/reason, alternates[]
- [Admin database explorer](./admin-database-explorer.md) - `/admin/database` (commit `fd618e0`) adds a nav item with a dropdown of all `te9_dev` tables (validated against `information_schema`), showing a paginated table
