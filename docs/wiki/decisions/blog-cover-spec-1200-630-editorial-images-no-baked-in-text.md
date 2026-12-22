---
type: Decision
title: "Blog cover spec: 1200×630 editorial images, no baked-in text"
description: "Settled (Q13) that blog covers are **1200×630** brand-consistent editorial images with **no baked-in text** — the title/heading is composed at render time, so t"
tags: [blog, images, og, tooling]
timestamp: "2026-12-22T11:16:10.427Z"
---

# Blog cover spec: 1200×630 editorial images, no baked-in text

Settled (Q13) that blog covers are **1200×630** brand-consistent editorial images with **no baked-in text** — the title/heading is composed at render time, so the image stays reusable and re-croppable across OG cards, listings and in-page heroes.

The generating model is not fixed: it is chosen **per post** via `phygital-which-ai`, and the candidate output is played back/reviewed *before* each paid run so credits are not spent on a wrong pick.
