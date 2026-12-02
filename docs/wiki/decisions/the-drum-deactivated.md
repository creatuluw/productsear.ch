---
type: Decision
title: The Drum fully deactivated — master switch + disabled cron
description: "The Drum is fully dark: a `feed_settings.enabled` master switch gates every surface (routes, RSS, sitemap, llms, hooks, admin) and both draw crons are `disabled_manually` — data kept intact, fully reversible."
tags: [the-drum, feature-flags, deactivation, feed, cron, devops]
status: accepted
timestamp: "2026-12-02T09:28:41.964Z"
---

# The Drum fully deactivated — master switch + disabled cron

## Context

Owner request (2026-12-02): deactivate the full The Drum feature in the app. The Drum had grown to many surfaces — `/feed` + methodology, RSS `/feed.xml`, nav link, homepage latest-3 cards, listing-stack sections ("on the drum" spine + "keep walking"), sitemap entries, llms.txt lines, Link-header RSS advertisement, the daily draw cron (4 cadence-gated slots) with approval emails, and the admin console. The existing visibility flags (`nav_enabled`, `homepage_cards_enabled`) were deliberately not kill switches — `/feed` stayed reachable — so a full deactivation needed a real gate.

## The choice

**Two layers, following the Digest deactivation precedent** ([[learnings/the-digest-is-deactivated-at-two-layers-feature]]):

1. **Feature gate** — master `enabled` boolean on `te9_dev.feed_settings` (default true; migration `scripts/migration-feed-master-flag.sql`). When false:
   - `/feed`, `/feed/methodology`, `/feed.xml` → 404 (route loads + RequestHandler gate)
   - sitemap drops the two feed hub paths; llms.txt drops the three drum lines and the drum data-note; hooks' `Link` header drops the RSS advertisement
   - app.html's static RSS `<link>` moved into `+layout.svelte` `<svelte:head>`, gated on the flag (static head chrome can't be conditional — the layout one is)
   - listing stack pages keep the listing, drop the drum queries entirely (`getStack(id, { drum: false })` → empty items/walk → the `{#if}` sections render nothing)
   - llms.ts raw-markdown branches gated — hooks serves `?view=llm` BEFORE route loads, so the dispatcher itself must check the flag or agents would still read drum markdown behind 404ing HTML pages
   - `drawNext()` returns null — no draws, no drafts, no approval emails; covers the 4 cron slots and admin draw-now alike
   - `navEnabled`/`homepageCardsEnabled` derive to false inside `getFeedSettings()`, so nav + homepage hide through the existing flag paths with zero component changes
2. **Cron** — `gh workflow disable feed-draw.yml` → state `disabled_manually` (no more scheduled runs whose only outcome is a gates-stop; Actions history stays clean).

**Admin self-service re-arm**: the `/admin/feed` settings form gained the master checkbox — flip it back on, re-enable the workflow (`gh workflow enable feed-dram.yml`... feed-draw.yml), and everything returns without a deploy. The flag is runtime DB state.

**What stays alive**: listing pages themselves (the corpus is the product; only the drum narration goes dark), the admin console, and the drawn items' data (feed_items untouched — re-enabling brings the cards back).

## Alternatives considered

- Just flip the two existing visibility flags — rejected: leaves /feed, RSS, draws and emails live; that's a hide, not a deactivation.
- Delete the code / drop tables — rejected: irreversible; the owner asked for deactivation, and drawn editorial items are content worth keeping.
- Gate only the cron (no code) — rejected: /feed, RSS and the approval-email path would stay half-live; also workflow state lives outside version control.
- Cache settings in hooks — rejected for now; hooks fetches settings only for HTML responses and drum-path raw-markdown requests (assets/data requests skip it), matching the app's existing per-page query pattern.

## Consequences

- Production verified dark (2026-12-02): all drum surfaces 404 or omit drum content; listing pages and search untouched; drawNext returns null; `--status` prints `master=OFF`.
- Local prod-build verification on :3999 covered both states (ON renders, OFF 404s) before deploy — the flag flip hit the shared Railway DB before the deploy landed, so old prod code kept serving until the new build went live (old code never reads the new column).
- The Pulse monthly schedule (see [[decisions/the-pulse-demoted-to-monthly]]) is moot while dark; on re-arm the gates simply resume from the current date.
- The daily-approval email flow stops entirely — nothing draws, nothing mails.
