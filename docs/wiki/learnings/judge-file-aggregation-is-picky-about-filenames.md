---
type: Learning
title: Judge-file aggregation is picky about filenames and completeness
description: The judging aggregator only matches files by strict patterns (`batch-*` / `\d+` ranges) — custom names like `my-pass-*` or `completions-*` silently yield 'query
tags: [tooling, evaluation]
timestamp: "2026-12-13T22:56:07.741Z"
---

# Judge-file aggregation is picky about filenames and completeness

The judging aggregator only matches files by strict patterns (`batch-*` / `\d+` ranges) — custom names like `my-pass-*` or `completions-*` silently yield 'query not found'. Also easy to lose writes: three judged batches (021–025, 092–097, 104–114) plus 4 queries were analyzed but never written to disk; validate JSON and reconcile file coverage against the query list before aggregating.
