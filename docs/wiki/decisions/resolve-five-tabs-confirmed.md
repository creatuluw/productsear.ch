---
type: Decision
title: Structure confirmed at five tabs — your take is the grilling prompt tab, Suggest is the single reader webform
description: Owner retracts the turn-8 "your take = webform" reading; the original five-tab structure stands. Your take is the copy-paste grilling prompt; Suggest is the one reader webform carrying both solution ideas and future problems.
tags: [resolve, tabs, structure, your-take, suggest, grill]
status: accepted
timestamp: "2026-12-02T11:56:10.000Z"
resource: src/lib/server/resolve/llm.ts
---

# Structure confirmed at five tabs — your take is the grilling prompt tab, Suggest is the single reader webform

## Context

In turn 8 the owner described "your take" as a reader-facing webform (solution ideas + future-article problems), which collided with both the settled copy-paste prompt (tab 4) and the Suggest intake (tab 5). Griller proposed a 4-tab collapse and asked how to reconcile the overlap. In turn 9 the owner retracted that reading: it was confusion, not a redesign.

## The choice

The **original five-tab structure stands, unchanged**:

1. **Problem** — intro + synopsis.
2. **Solution paths** — hybrid corpus picks + reasoning trail + owner veto.
3. **The spec** — copy-feedable LLM spec with copy-to-clipboard.
4. **"Your take"** — the **grilling prompt tab**: a reader-addressed prompt derived from the full article, wired to the grill-with-docs methodology, copied into the reader's own LLM.
5. **"Suggest"** — the **single reader webform**: one intake accepting *both* solution ideas for this article's problem *and* problems the reader wants covered in future articles.

The turn-8 webform idea belongs entirely to Suggest. No 4-tab collapse, no prompt relocation. `article_suggestions` carries both kinds — a solution idea and a future problem are the same row shape, distinguished by a kind field.

## Consequences

- Copy-to-clipboard metrics attach to tabs **3 and 4** (the spec and the grilling prompt), not just tab 3.
- The weekly digest surfaces the Suggest stream — both solution ideas and future-problem entries, flagged by kind.
- `article_suggestions` needs a kind discriminator (solution-idea vs future-problem), not a second table.
- The earlier "your take collapses into reader webform" reading is superseded — see [[decisions/your-take-collapses-into-reader-webform-article-suggestions-]].
