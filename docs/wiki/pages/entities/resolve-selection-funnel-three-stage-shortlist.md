---
type: Entity
title: Resolve selection funnel (three-stage shortlist algorithm)
description: "The resolve feature's tab-2 selection is a three-stage funnel running frame-first: case frame → frame-aimed recall (LLM queries + tag-anchored searches) → analyst verdicts with a validity gate and article collection tags."
tags: [resolve, selection, llm]
timestamp: "2026-12-02T12:51:20.076Z"
---

# Resolve selection funnel (three-stage shortlist algorithm)

The resolve feature's tab-2 selection is a three-stage funnel in `src/lib/server/resolve/pipeline.ts`, running **frame-first** (the frame drives the search, not the other way around):

1. **Case frame first** — the LLM states the goal, 3-4 checkable acceptance criteria, and 2-4 hard requirements; with sane defaults if derivation fails. The frame is reused by spec and your-take prompts.
2. **Frame-aimed recall** — the LLM derives 4 diverse queries (6 on the expansion pass) that the frame's requirements aim at what a solution must do, run through hybrid search at a lowered relevance floor of 0.2 (0.15 on expansion), pool capped at 15 (25); plus **tag-anchored searches** for corpus tags aligned with the frame. Merged into one pool keeping all ranking signals (rerank score, RRF, embedding distance, cross-query agreement).
3. **Analysis + validity gate** — the analyst LLM judges EVERY candidate against the frame with the ranking numbers as evidence, then outputs exactly the picks that clear the bar (the article requires ≥4 solutions with fit above 6/10 — never pads a weak pool) plus up to 10 alternates (fit ≥ 3) with per-pick notes, and chooses the **article's collection tags** from the pool's tag vocabulary (top 30). The **validity gate** demands ≥4 picked items with fit > 6/10; on failure one wider-recall expansion pass re-anchors queries on the frame requirements; if it still fails the shortlist email is marked INVALID and drafting refuses the selection.

The owner then reviews the shortlist (see [the shortlist review stage](shortlist-review-stage-admin-resolve-candidates.md)) before drafting consumes the confirmed picks. Corpus-grounded collection tags travel with the post as `article_tags` (text[]) on `resolve_posts` / `articleTags` on `CandidateSet` + `ResolvePost`, linking the article to the items its solutions were chosen from.
