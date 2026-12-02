# HANDOFF — the Spotlight feature

**Status:** examples approved-ready · feature **not started** · last touched 2026-11-19
**Pick up by:** reading this file top to bottom, then the linked references.

---

## Goal

Give the site owner an admin surface where they can **search the listing corpus, promote one or more listings into a structured write-up ("spotlight post") in one of 16 editorial formats, have it LLM-drafted from stored corpus data, approve it by email, and publish it as an evergreen page at `/spotlight/[slug]`** — turning the curated collection into a published, SEO/LLM-citable editorial layer on top of the search engine.

The Editorial menu is **locked: all 16 formats are in the workflow** (owner decision, 2026-11-19). Each format exists as a fully-drafted, site-styled example in this folder — those examples are the drafting templates and the visual target.

## Why it matters

- The Drum (the feed) proves the corpus can narrate itself; Spotlight is its evergreen, admin-curated, long-form sibling — a surface competitors without the corpus cannot reproduce.
- New since the format catalog: **search_logs** (live since 2026-11-18) gives demand-side data; format C3 (Search Demand Memo) runs on it and is the one format no competitor can copy.

## What already exists (do not rebuild)

| Asset | Where |
|---|---|
| 16 format examples (visual + editorial target) | this folder, `index.html` gallery |
| Master stylesheet (exact site tokens) | `_spotlight.css` in this folder |
| Design tokens source | `src/app.css` (Hanken Grotesk + Martian Mono, OKLCH, #0021FF accent, light/dark) |
| Admin console shell + guard | `src/routes/(admin)/admin/` (+layout guards, nav in `+layout.svelte` sections array) |
| Corpus search for admin | `src/lib/server/search.ts` → `hybridSearch(q, page, pageSize)` (same as `/api/search`) |
| LLM drafting helper | `src/lib/server/feed/llm.ts` (`draftText`/`draftJson`, provider chain z.ai → railway gateway) |
| Email approval gate pattern | `src/lib/server/feed/approval.ts` + `docs/wiki` → drum-email-approval-pipeline; env: `DRUM_APPROVAL_SECRET`, `DRUM_APPROVAL_EMAIL` |
| Listing data + analysis fields | `te9_dev.bookmarks` (+ `_analysis`: purpose, how_to_use, when_to_use), `bookmark_archetypes` (jsonb), `bookmark_embeddings` |
| House rules that bind | back up + dry-run destructive DB work · every `?view=llm` branch renders an LLM document · keep `?view=llm` chrome-free · LLM-authored structured output is normalized deterministically (prompt asks for shape, code guarantees it) |

## The 16 formats (locked)

Family A — single listing: 1 Tool Teardown · 2 First-Run Guide · 3 Curator's Note · 4 Comeback Review · 5 Underdog vs Default
Family B — cluster: 6 Head-to-Head · 7 Ranked Listicle · 8 Alternatives Page · 9 Toolkit/Stack · 10 Collection Tour
Family C — data research: 11 State-of-Report · 12 Trend Brief · 13 Search Demand Memo · 14 Graveyard Report
Family D — explainer/narrative: 15 Field Guide · 16 Workflow Story

(Example filenames in this folder: `a1-…` … `d2-workflow-story.html`.)

## Proposed build shape (suggestion, not a contract)

1. **Migration** `scripts/migration-spotlight.sql` via `scripts/run-sql.ts` (dry-run, then `--commit`): `te9_dev.spotlight_posts` — id uuid, slug (unique), format text, title, status draft|published, listing_ids jsonb (int[] of bookmarks.id), body jsonb (same shape as examples: standfirst, sections, evidence, question), requires_approval bool, published_at, created_at. Index on published_at desc.
2. **Server** `src/lib/server/spotlight/` — formats registry (16 entries: id, name, family, example link, system prompt + body schema, required listing count), draft pipeline (reuses `feed/llm.ts`), queries.
3. **Admin** `src/routes/(admin)/admin/spotlight/` — corpus search box (calls hybridSearch server-side), multi-select listings, format picker, "draft" (renders preview), approve/reject/draft-again, publish/retract/delete, list of existing posts. Add `searches`-style nav entry (`sections` array in `(admin)/admin/+layout.svelte`).
4. **Approval** reuse the drum's email-gate pattern (preview + Approve / Generate new / Skip links) — nothing auto-publishes.
5. **Public** `src/routes/spotlight/[slug]/+page(.server).ts` — renders body in the exact styling of the examples (copy `_spotlight.css` into app CSS conventions), `?view=llm` twin, OG card via the shared `src/lib/server/og.ts` builder, listing cards deep-link to `/listings/[id]`.
6. **Discovery** — decide later: sitemap inclusion (note: sitemap is hub-surfaces-only by decision 2026-11-10; spotlight slugs would need a decision revision), optional RSS extension, nav/homepage surfacing.

## Dependencies / blockers

- **Railway LLM gateway 503 "Loading model"** — the draft provider chain is down; drafting is dead until fixed or replaced (see wiki learning: when-llm-providers-are-down…). Fix first, or build with a stub drafter and gate publish on it.
- z.ai (GLM-5) primary also failing before the gateway — verify `ZAI_API_KEY` validity when picking this up.

## Acceptance criteria

- [ ] `te9_dev.spotlight_posts` exists; migration dry-run then committed via `run-sql.ts`
- [ ] `/admin/spotlight` lets the owner search the corpus (hybrid search), select 1+ listings, pick any of the 16 formats, and generate a draft
- [ ] Draft body conforms to the format template (structure enforced in code per format, not just prompted)
- [ ] Every draft is gated by the email approval flow (Approve / Generate new / Skip) before it can publish
- [ ] Published post lives at `/spotlight/[slug]` styled like the examples (indistinguishable from `_spotlight.css` rendering)
- [ ] `/spotlight/[slug]?view=llm` returns a clean markdown LLM document (no human chrome)
- [ ] OG card renders for published posts (shared og builder)
- [ ] Draft failure (LLM down) never crashes the admin UI; error is visible and retryable
- [ ] Retract + delete work; drafts are never publicly reachable
- [ ] `npm run check` and `npm run build` green; no regression to `/api/search`, feed, or admin routes
- [ ] Wiki: entity page for spotlight-posts + decision note if sitemap/nav decisions change; changelog entry recorded

## Out of scope (v1)

- Scheduled/auto drafting (that's the Drum's job)
- Multi-language, comments, analytics beyond what exists
- Public spotlight *index* page (`/spotlight`) — decide after first real posts exist
