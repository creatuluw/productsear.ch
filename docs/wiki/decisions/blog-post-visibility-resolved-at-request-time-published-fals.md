---
type: Decision
title: "Blog post visibility resolved at request time (published !== false && date <= now)"
description: "Q12 settled for the phygital blog: a post is public only when `published !== false` **and** its `date` is <= now, and that check happens at **request time** rat"
tags: [blog, publishing, scheduling]
timestamp: "2026-12-22T11:14:17.157Z"
---

# Blog post visibility resolved at request time (published !== false && date <= now)

Q12 settled for the phygital blog: a post is public only when `published !== false` **and** its `date` is <= now, and that check happens at **request time** rather than via a build step or scheduler. Scheduling is therefore free — no cron job, no rebuild-on-publish, and no separate "scheduled" state; a future-dated post is simply not visible until its date passes.

Consequence for anything that reads posts: apply the same two-part predicate at the read site (index listing, post route, sitemap/feed, `og:image` resolution) instead of filtering once at build. Anything that must see future-dated posts (previews, editor, admin) has to opt out of the predicate explicitly.
