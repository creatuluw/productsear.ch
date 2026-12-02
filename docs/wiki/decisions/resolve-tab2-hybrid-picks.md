---
type: Decision
title: Tab-2 picks are search-proposed with owner veto; the draft records a reasoning trail on a management surface
description: Solution-path picks are proposed by corpus searches the drafting agent runs, the owner edits them on a draft page, and the draft stores a reasoning/provenance trace (queries, candidates, pick/drop rationale).
tags: [resolve, tab-2, corpus, search, provenance, draft-editor, grill]
status: accepted
timestamp: "2026-12-02T10:47:50.000Z"
---

# Tab-2 picks: search-proposed, owner-vetoed, reasoning trail on a management surface

## Context

Tab 2 (Solution paths) is corpus-linked by design, so it must be filled from the ~4.8k listings, not invented. The owner is solo — there is no editorial team to hand-curate every pick. The deactivated Drum drafted items catch-and-skip with no visible reasoning, so the owner could never see which searches surfaced which candidates or why items were kept — the opposite of what resolve's owner needs when vetting quality.

## The choice

Tab-2 picks are **search-proposed with owner veto** (hybrid). At draft time the drafting agent derives corpus searches from the week's problem, runs them, and proposes candidate packages; the owner edits, adds, or swaps picks on the draft page before approving. The draft stores a **reasoning trail** — every query run, the candidates each query returned, and the pick/drop rationale per item — inspectable on the draft surface, so the owner can see exactly how each pick was chosen. The draft page doubles as the **management surface** for the article-in-the-making: edit tab content, manage corpus picks, and read the trail.

## Alternatives

- **Full auto** — the agent picks and the owner only approves at publish. Rejected: a solo owner still needs to eyeball each corpus pick, and full-auto hides the provenance that makes vetting possible.
- **Full pre-curation** — the owner hand-picks every item before drafting. Rejected: slow, and it makes the weekly cadence unaffordable for a solo owner.

## Consequences

- `resolve_posts` gains a **reasoning-trail `jsonb`** field beside the tab-structured content.
- The draft editor UI (edit tabs, add/remove/swap picks, view trail) is real scope, not a bonus.
- Analytics can later correlate reasoning trails with engagement to learn which picks perform.
