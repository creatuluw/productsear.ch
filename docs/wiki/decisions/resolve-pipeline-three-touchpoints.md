---
type: Decision
title: Resolve production pipeline is machine-drafted end-to-end with three human touchpoints (synopsis choice, draft approval, weekly digest)
description: "The resolve post is machine-drafted end-to-end, gated by three human touchpoints: a synopsis ballot email, a draft-approval button (email + draft page), and a weekly owner digest with anonymous metrics."
tags: [resolve, blog, pipeline, approval, email, digest, analytics, search]
status: accepted
timestamp: "2026-12-02T10:00:00.000Z"
---

# Resolve production pipeline is machine-drafted end-to-end with three human touchpoints

## Context

Grill Q2 asked who produces the weekly resolve post. The owner picked full machine-drafting with email approval (option c) and expanded it into a complete pipeline, answering the authorship question that was open in [[decisions/resolve-post-five-tab-structured-article]].

## Choice

The resolve article is **drafted entirely by machine, gated by three human touchpoints**:

1. **Synopsis ballot** — before writing anything, the LLM emails the owner 5 resolve synopses; the owner clicks one.
2. **Draft approval** — the chosen synopsis is drafted into a full article using **te9-writing** (owner's writing voice) + **unslop** (AI-tell strip); the owner gets a draft-link email and approves via a button in the email and on the draft page.
3. **Weekly digest** — the owner receives a weekly digest of all articles with anonymous metrics (views, tab clicks, per-tab reading time, copy-to-clipboard usage) plus reader suggestions.

Each article carries an archetype so per-article metrics accumulate into topic-popularity data, and articles referencing corpus packages/apps feed back into search so use-case/solution queries improve over time.

## Consequences

- Reuses the Drum's proven inbox-native approval shape ([[decisions/drum-items-gate-on-email-approval-preview-approve]]) but with a ballot→draft→approve arc instead of per-item preview.
- The fifth tab ("Suggest") feeds both future synopsis ballots and the weekly digest.
- Requires anonymous per-article event tracking (views, tab clicks, per-tab read time, copy-to-clipboard) — a new analytics surface beyond the existing Plausible pageviews.
- Execution-location question is still open: te9-writing + unslop live on the owner's local disk, which CI cannot read — see `docs/specs/resolve.md`.
