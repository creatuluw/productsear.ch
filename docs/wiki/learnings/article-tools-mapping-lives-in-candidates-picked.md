---
type: Learning
title: "Article↔tools mapping lives in candidates.picked[].listing_id"
description: "Per-article tech/tools answerability already exists: `resolve_posts` exposes `archetype`, `candidates.frame`, `candidates.picked[]` (with `listing_id`, fit scor"
tags: [metadata, schema, search-index]
timestamp: "2026-12-02T15:49:44.077Z"
---

# Article↔tools mapping lives in candidates.picked[].listing_id

Per-article tech/tools answerability already exists: `resolve_posts` exposes `archetype`, `candidates.frame`, `candidates.picked[]` (with `listing_id`, fit score, rationale), `candidates.alternates[]`, `reasoning_trail`, and provenance (`reader_sourced`, `source_suggestion_id`). Known gap: published articles are not yet embedded into the search index, and there is no materialized `resolve_article_tools` view — spec-deferred next increments.
