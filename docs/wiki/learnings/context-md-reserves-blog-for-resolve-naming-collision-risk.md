---
type: Learning
title: "CONTEXT.md reserves \"blog\" for Resolve — naming collision risk"
description: "`CONTEXT.md` defines **Resolve** as \"the weekly problem-blog feature\" and explicitly says to avoid the word *blog* when referring to it. Resolve is DB-backed, m"
tags: [glossary, resolve, blog]
timestamp: "2026-12-22T10:47:24.866Z"
---

# CONTEXT.md reserves "blog" for Resolve — naming collision risk

`CONTEXT.md` defines **Resolve** as "the weekly problem-blog feature" and explicitly says to avoid the word *blog* when referring to it. Resolve is DB-backed, machine-drafted, five-tab, served at `/resolve`, with nav hidden.

So adding a human-authored markdown blog at `/blog` creates a second editorial surface that shares vocabulary with an existing feature. When touching either surface, keep the terms distinct in code, docs and glossary (`Blog` = markdown publication, `Resolve` = structured weekly problem-blog) and note that `/resolve` stays out of the nav.
