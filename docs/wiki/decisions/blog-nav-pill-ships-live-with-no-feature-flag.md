---
type: Decision
title: Blog nav pill ships live with no feature flag
description: "Settled in Q9: the `blog` pill goes into the main nav immediately at launch — no feature flag, no staged rollout — and v1 must seed at least one published post "
tags: [blog, navigation, launch]
timestamp: "2026-12-22T11:08:51.298Z"
---

# Blog nav pill ships live with no feature flag

Settled in Q9: the `blog` pill goes into the main nav immediately at launch — no feature flag, no staged rollout — and v1 must seed at least one published post so the blog is never an empty shell.

Implication for build order: the blog routes, nav entry, and discovery surfaces go live together rather than behind a toggle, so anything unfinished in the blog surface blocks the pill, not vice versa.
