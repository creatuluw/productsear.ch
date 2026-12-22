---
type: Decision
title: Synopsis ballot is reader-driven with machine top-up; reader-sourced topics are credited in the article
description: Suggest submissions auto-become synopsis-ballot candidates (deduped against past articles); the LLM tops up from corpus signals only when submissions are few, and any reader-sourced topic is credited explicitly in the published article.
tags: [resolve, synopsis-ballot, suggest, sourcing, attribution, provenance, grill]
status: accepted
timestamp: "2026-12-02T12:00:00.000Z"
resource: src/lib/server/resolve/emails.ts
---

# Synopsis ballot: reader-driven, machine top-up, credited

## Context

The weekly synopsis ballot needs five candidates before the owner can click one and trigger drafting. The owner is solo and wants a zero-prep kickoff — no hunting for topics every week. The Suggest tab already produces a submissions stream (solution ideas AND future problems) that would otherwise just sit in the digest, unused as sourcing. Provenance is a stated requirement throughout resolve (the reasoning trail makes Tab-2 picks auditable), so the same bar should apply to where a topic came from.

## The choice

The ballot is **reader-driven with machine top-up**. Suggest submissions auto-become ballot candidates, deduped against past articles so nothing repeats. The LLM tops up from corpus signals — archetype gaps, new arrivals, no repeats — only when submissions are too few to fill five. Articles **credit reader-sourced topics explicitly**: when a topic comes from a reader, the published article names that provenance in its Tab-1 prose (and optionally the digest).

## Alternatives

- **All-LLM** — five candidates derived purely from corpus signals every week. Rejected: it ignores the reader demand signal already flowing into Suggest, and it starts the owner's week from machine guesswork rather than real asks.
- **Owner-supplied** — the owner writes the five candidates. Rejected: contradicts the zero-prep goal; the owner already has three touchpoints and doesn't want topic-sourcing added to them.

## Consequences

- `article_suggestions` gains **ballot-used state tracking** — a submission must record whether it was used as a ballot candidate, so dedup and credit are reliable.
- **Attribution lands in Tab-1 prose** (and possibly the digest) for reader-sourced topics — a permanent editorial obligation, not a one-off.
- Submission quality now directly shapes articles, which makes the **moderation/spam question load-bearing** (next decision) — a spam wave would pollute both the ballot and the digest.
