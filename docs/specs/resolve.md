# Resolve — productsear.ch weekly problem-blog spec

**Status:** converged (grill Q15, 2026-12-02) · **Next step:** implementation plan (vertical slices)
**Origin:** 15-turn grill-with-docs interview; decisions logged per turn (see `docs/wiki/decisions/resolve-*`)

---

## 1. Overview

**Resolve** is a weekly problem-blog feature: each post walks a reader from a stated problem to a reusable, copy-feedable spec. A **resolve post** is a machine-drafted, owner-approved, five-tab structured article that resolves a real problem by pulling solution paths from the productsear.ch corpus (listings = packages/apps with archetypes) and distilling them into a high-level LLM-ready spec. It is a reading-first editorial surface — distinct from the search app — with its own anonymous analytics, reader intake, and weekly human-gated production rhythm. It is independent of the deactivated Drum and reuses the Drum's infra patterns (utobo email, LLM chain, RSS/sitemap/llms, admin layout flags) without touching `feed_items`.

## 2. Article structure — the five tabs

Every resolve post is a five-tab structured article, stored as tab-structured JSONB:

1. **Problem** — intro + synopsis of the week's problem. Reader-sourced topics are credited explicitly in this prose.
2. **Solution paths** — how the problem could be solved using packages/articles from the corpus collection. Picks are search-proposed with owner veto (hybrid search over the corpus at draft time), and the post carries a **reasoning trail**.
3. **The spec** — a high-level spec anyone can copy-feed to an LLM (references, shape, patterns). Copy-to-clipboard button; usage counted.
4. **"Your take"** — the grilling-prompt tab: a reader-addressed prompt derived from the full article, embedding a self-contained grill-with-docs protocol, that the reader pastes into their own LLM. Copy-to-clipboard button; usage counted. Derived at publish time, owner-reviewed, stored in the post.
5. **Suggest** — the single reader webform: readers submit solution ideas for this article's problem AND/OR future-article problems (one intake, both kinds). Moderation is handled in the weekly digest.

## 3. Production pipeline — weekly loop, three human touchpoints

1. **Synopsis ballot** (touchpoint 1) — the LLM emails the owner 5 synopses. **Reader-driven with machine top-up**: approved Suggest submissions auto-become candidates (deduped against past articles); the LLM tops up from corpus signals (archetype gaps, new arrivals, no repeats) only when submissions are too few. Owner clicks one to trigger drafting.
2. **Choice → draft** — the full article is drafted by the LLM using **te9-writing** (owner's voice: tutorial-first, formality 3/10, AI-tell removal) and **unslop** (AI-pattern strip, two-pass), from the skills volume. Tab-2 picks are search-proposed at draft time; the owner edits/swaps on the draft surface.
3. **Draft-ready email** (touchpoint 2) — the owner gets a link to the drafted article.
4. **Approve → publish gate** — an approve button in BOTH the email and on the draft surface. Approval is the only thing that makes a post eligible to publish; nothing auto-publishes.
5. **Weekly digest** (touchpoint 3) — the **digest cockpit**: anonymous metrics + pending reader suggestions (with approve actions) + the approved reader stream, in one email.

**Scheduling:** digest lands **Friday afternoon** (Amsterdam). **Approval is the publish gate**; approved-and-waiting fresh posts **publish Monday by preference** (a "next Monday" scheduler). Approval on a Monday publishes into that day's slot. Weekly rhythm: synopsis ballot early week → draft midweek → Friday digest review → Monday publish.

## 4. Execution

- Processing runs in the **Railway deployment** (not GitHub Actions, not a local runner).
- **Skills ride a Railway volume** — te9-writing, unslop, and grill-with-docs live on a volume mounted into the deployment, injected outside git (never in the public repo). The owner's local disk is the single source of truth with an explicit push-to-volume sync step; the volume path is read from an env var (e.g. `SKILLS_DIR`). The repo carries only the env-based lookup, never the Proprietary content.

## 5. Data model — four fresh tables

App-owned tables (pattern: `bookmark_archetypes`), Postgres `te9_dev`. `feed_items` is untouched; the Drum stays dark and independently re-armable.

- **`resolve_posts`** — one row per article: the five tabs as tab-structured `jsonb`, plus per-article archetype, status (`draft` | `scheduled` | `published`), `publish_at` (the Monday publish slot), the reasoning trail, the stored "your take" prompt, and publish metadata.
- **`synopsis_ballots`** — one row per week's 5-synopsis ballot; the owner's click on a candidate triggers drafting. Carries reader-vs-machine source and credit flags per candidate.
- **`article_events`** — anonymous per-article analytics events (view, tab-click, per-tab read time, copy-to-clipboard).
- **`article_suggestions`** — reader submissions from the Suggest webform: kind (`solution idea` | `future problem`), an archetype classification, and state `pending` → `approved` → `ballot-used`; surfacing for approval in the digest cockpit.

## 6. Surfaces & discovery — soft launch

- **`/resolve`** — the standalone hub URL listing published posts; **nav-hidden** (no nav entry), reachable by URL.
- **`/resolve.xml`** — resolve's own RSS feed.
- **sitemap + llms.txt** — both include `/resolve`.
- Nav entry flips on later via the same layout-flag pattern the Drum used (one-line flag flip).

## 7. Analytics — anonymous, per-article

Event taxonomy in `article_events` (no accounts, cookieless):

- `view` — article opened.
- `tab-click` — which tab was activated.
- `read-time` — per-tab reading time.
- `copy` — copy-to-clipboard usage on tabs 3 AND 4 (the spec and the grilling prompt).

Each article carries an archetype; per-article metrics accumulate into per-archetype popularity trends (topic popularity), surfaced in the digest cockpit.

## 8. Suggest intake & moderation — defended twice

- **Mechanical intake defenses** on the Suggest webform: per-IP rate limiting, a honeypot field, length caps, basic filtering.
- **Owner approval before surfacing** — a submission reaches the ballot candidate pool or the digest's reader stream only after the owner approves it.
- **Approval rides the digest** — pending submissions appear in the digest email with signed approve actions (utobo, Drum-approval pattern), making the digest the moderation cockpit.
- **Archetype classification** — every submission is tagged to an archetype (corpus taxonomy / collections) so trends analysis can answer "what are readers asking about" and cross-reference it against per-article popularity.
- **Credit** — reader-sourced topics are credited explicitly in the article's Problem prose (and optionally the digest).

## 9. Search-corpus integration — intent

Published articles and the packages they carry feed the search engine, so NLP search improves for use-case/solution queries over time. Mechanics (embedding articles, boosts) remain an implementation detail.

## 10. Visual identity — variant-session plan

- **Target:** a distinct **editorial identity** — magazine/blog-like reading experience: larger type, reading-first tab layout, own accent treatment — within the site's token system.
- **Base build** ships on the existing warm-paper tokens (no design work now).
- **Post-launch:** a live **design-variants pass** (like the homepage redesign), run once real articles exist, iterates layouts/treatments toward the editorial identity. Sequenced after first publish.

## 11. Out of scope / non-goals

- **No Drum re-arm dependency** — resolve works with the Drum fully deactivated; `feed_items` is never written.
- **No accounts** — all analytics are anonymous; no reader identity.
- **No comments** — the only reader surface is the Suggest webform; no reply/comment threads.
- **Nothing auto-publishes** — every published post passed the owner's approve click.
- **No retroactive prompt updates** — post-publish edits do not auto-refresh the stored "your take" prompt (owner re-derives manually if needed).

## 12. Open implementation notes (deliberately deferred)

- Exact event-pruning/retention policy for `article_events`.
- The digest's exact send hour on Friday (afternoon window is settled; precise time is not).
- Nav-flip timing — the layout flag exists; when it flips is a post-launch call.
- Embedding/boost mechanics for search-corpus integration.
- Exact `synopsis_ballots` dedupe window against past articles.
- Visual identity: specific type scale, accent, and tab layout — resolved in the variant pass, not the base build.
