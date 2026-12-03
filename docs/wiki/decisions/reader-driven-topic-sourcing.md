---
type: Decision
title: Reader-driven topic sourcing with explicit reader credit
description: Weekly ballot topics are sourced from readers (with machine top-up), rather than being generated purely by the owner or algorithm. Reader-sourced topics must be
tags: [sourcing, digest, provenance]
resource: src/lib/server/resolve/pipeline.ts
timestamp: "2026-12-02T11:12:05.775Z"
---

# Reader-driven topic sourcing with explicit reader credit

Weekly ballot topics are sourced from readers (with machine top-up), rather than being generated purely by the owner or algorithm. Reader-sourced topics must be explicitly credited in the article as provenance.

This was a deliberate direction shift for the digest pipeline: reader submissions now feed the ballot directly, which makes the Suggest webform's spam defenses load-bearing for article content, not just a side channel.
