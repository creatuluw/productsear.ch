---
type: Learning
title: Multiple recap sessions can share one wiki
description: A parallel session (homepage-variant work) writes to the same docs/wiki/. When cleaning filename-length warnings, only touch files owned by your own session (e.
tags: [wiki-hygiene, concurrency]
timestamp: "2026-12-02T11:31:40.511Z"
---

# Multiple recap sessions can share one wiki

A parallel session (homepage-variant work) writes to the same docs/wiki/. When cleaning filename-length warnings, only touch files owned by your own session (e.g. resolve-session files) and leave the parallel session's files alone, since it manages its own renames/references.
