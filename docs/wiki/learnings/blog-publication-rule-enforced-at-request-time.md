---
type: Learning
title: Blog publication rule enforced at request time
description: "Posts are gated in code as `published !== false && date <= now`, evaluated when a request is served (not at build time), so draft posts can be committed safely "
tags: [blog, sveltekit]
timestamp: "2026-12-22T12:04:07.760Z"
---

# Blog publication rule enforced at request time

Posts are gated in code as `published !== false && date <= now`, evaluated when a request is served (not at build time), so draft posts can be committed safely and go live automatically at their publish date.
