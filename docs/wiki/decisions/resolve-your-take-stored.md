---
type: Decision
title: Your take prompt derived at publish time and stored with the article
description: The drafting LLM derives the "your take" grilling prompt during drafting; the owner reviews and edits it on the draft surface before approval; it ships as tab-4 content in resolve_posts jsonb.
tags: [resolve, your-take, tab-4, prompt-derivation, publish-time, grill]
status: accepted
timestamp: "2026-12-02T11:03:51.000Z"
---

# Your take prompt: derived at publish time, stored with the article

## Context

The "your take" prompt is resolve's distribution hook — it is how the grill-with-docs methodology reaches a reader's own LLM, so its quality is the feature's value. The owner approves every article anyway (touchpoint 2), so there is no review gap to justify deferring generation. Read-time generation was unreviewable — the owner could not see the exact prompt a reader would paste — and it incurred a per-reader LLM cost plus a serving endpoint on every read.

## The choice

The "your take" prompt is **derived at publish time and stored**. The drafting LLM derives the prompt during drafting; the owner reviews and edits it on the draft surface before approval; it ships as tab-4 content in the `resolve_posts` jsonb. The copy button serves the stored text. Stable, reviewable, one generation per article, zero per-reader generation cost.

## Alternatives

- **Read-time generation** — generate the prompt per reader request. Rejected: unreviewable by the owner, per-reader LLM cost, and it needs a tab-4 serving endpoint.
- **Hybrid refresh flag** — store a baseline, re-derive on a flag or schedule. Rejected: extra machinery for a prompt that rarely needs to change once approved, and it reopens the review gap the owner closed at approval.

## Consequences

- Post-publish article edits do **not** auto-refresh the prompt — the owner re-derives manually if needed.
- No tab-4 LLM endpoint is required; the prompt is inert stored content.
- Unblocks the methodology-distribution question: the stored prompt can embed the grill-with-docs instructions directly.
