---
type: Learning
title: Concurrent-session deploys need scoped commits
description: Two sessions pushed to main concurrently (`104e3b3` then `046b5bb`); the interleave was clean only because commits were scoped to each session's own files. When
tags: [git, workflow]
timestamp: "2026-12-02T16:21:58.078Z"
---

# Concurrent-session deploys need scoped commits

Two sessions pushed to main concurrently (`104e3b3` then `046b5bb`); the interleave was clean only because commits were scoped to each session's own files. When working alongside another active session, commit only your files and expect interleaved pushes/deploys.
