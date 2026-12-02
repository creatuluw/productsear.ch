---
type: Learning
title: Phantom-module imports are the recurring build failure mode
description: Multiple modules (rejectPost in queries, the scheduler's imports) were written against functions that don't exist in this codebase. Always verify query/helper n
tags: [build, svelte-check]
timestamp: "2026-12-02T11:59:59.183Z"
---

# Phantom-module imports are the recurring build failure mode

Multiple modules (rejectPost in queries, the scheduler's imports) were written against functions that don't exist in this codebase. Always verify query/helper names against the real modules before writing dependent files; type-check caught them all.
