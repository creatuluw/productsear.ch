---
type: Entity
title: resolve_posts article selection schema
description: "Each article row stores: `article_tags` (text[], the article↔item collection key), `candidates` jsonb ({frame, picked[] with listing_id/fit/reason, alternates[]"
tags: [schema, articles]
timestamp: "2026-12-02T16:14:09.823Z"
---

# resolve_posts article selection schema

Each article row stores: `article_tags` (text[], the article↔item collection key), `candidates` jsonb ({frame, picked[] with listing_id/fit/reason, alternates[], valid}), plus a reasoning trail. "Which items were part of a solution" = `candidates.picked[].listing_id` — queryable today.
