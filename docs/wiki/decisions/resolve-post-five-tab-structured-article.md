---
type: Decision
title: Resolve post is a five-tab structured article, not a living update or plain essay
description: A resolve post has five tabs — problem, solution paths, the spec, reader-addressed "your take", and a suggest intake for future problems.
tags: [resolve, blog, structure, spec, your-take, suggest, grill]
status: accepted
timestamp: "2026-12-02T09:45:24.000Z"
---

# Resolve post is a five-tab structured article

## Context

Owner pitched "resolve" (turn 0): a weekly blog posting about a problem that needs solving — e.g. "my boss wants a report by tomorrow", "our agent returns false data", "our dev process is slow". Grill Q1 asked what a resolve post is at core: a living resolution arc, a frozen essay, a problem-plus-listings piece, or a combination.

## The choice

Owner answered (turn 2): a resolve post is a **structured article — three content tabs + one artifact tab + one intake tab**:

1. **Problem** — intro + synopsis of the weekly problem.
2. **Solution paths** — how to solve it with packages/articles from the corpus collection (corpus-linked by design).
3. **The spec** — a high-level spec anyone can copy-feed to an LLM, with references, shape, and patterns to help an LLM get started.
4. **"Your take"** — a prompt derived from the full article (all context + data) that the reader pastes into their own LLM, wired to the grill-with-docs interview methodology, so the reader generates a spec with their own situation/expertise baked in. (Corrected from the owner's first "my take" — it is reader-addressed.)
5. **Suggest** — readers suggest problems/challenges for future resolve articles; the intake is reported back in the weekly digest. (Added in a later grill turn — the article format is five tabs, not four.)

The resolution-arc fork dissolves: the post IS the resolution (tabs 2–3). No resolved/unresolved post state.

## Consequences

- Tab 2 makes every resolve post a search-surface entry into the corpus by design.
- "Your take" ships the grill-with-docs interview methodology as a portable prompt, not a live agent.
- Tab 5 (Suggest) feeds future synopsis ballots and the weekly digest; moderation/spam handling is still open.
- Open questions recorded at `docs/specs/resolve.md`: Drum-plumbing reuse vs fresh build, URL/nav/RSS/sitemap surfaces, tab-2 pick selection, prompt-derivation timing, problem sourcing, suggestion moderation, tone/visual identity, methodology distribution.
