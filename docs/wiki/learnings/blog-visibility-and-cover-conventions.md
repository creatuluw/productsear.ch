---
type: Learning
title: Blog visibility and cover conventions
description: "Posts are public only when `published !== false && date <= now` — scheduling is evaluated at build time from frontmatter, no runtime gating. Covers are phygital"
timestamp: "2026-12-22T11:29:47.939Z"
---

# Blog visibility and cover conventions

Posts are public only when `published !== false && date <= now` — scheduling is evaluated at build time from frontmatter, no runtime gating. Covers are phygital-generated at 1200×630 and committed to `static/blog/posts/` rather than generated per-request.

Before any paid image run, the model, prompt, and cost estimate are played back for approval. Drafts live as markdown in the repo so the first post (the tool-hunting / FOMO story, built around the grandpa-built-with-me memory and the builder-not-consumer pivot) is authored through the skill.
