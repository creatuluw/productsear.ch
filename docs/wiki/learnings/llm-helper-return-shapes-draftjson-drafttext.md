---
type: Learning
title: "LLM helper return shapes: draftJson/draftText"
description: `draftJson` and `draftText` return `{ data | text, provider }` wrappers, not raw strings/values. Code consuming them directly as strings/objects breaks at type-
tags: [llm, types]
timestamp: "2026-12-02T11:59:59.034Z"
---

# LLM helper return shapes: draftJson/draftText

`draftJson` and `draftText` return `{ data | text, provider }` wrappers, not raw strings/values. Code consuming them directly as strings/objects breaks at type-check. Pipeline code (pipeline.ts) was rewritten wholesale to unwrap these.
