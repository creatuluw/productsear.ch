---
type: Decision
title: Your take prompt embeds a self-contained grilling protocol
description: The stored "your take" prompt carries a condensed interview/spec protocol inline, self-contained and fetch-free, condensed from the grill-with-docs skill on the skills volume.
tags: [resolve, your-take, tab-4, grill, methodology-distribution, prompt, embed]
status: accepted
timestamp: "2026-12-02T11:15:00.000Z"
---

# Your take prompt: embeds a self-contained grilling protocol

## Context

The "your take" prompt is pasted by readers into arbitrary LLM chats — ChatGPT, Claude, IDE assistants, agents. Those tools may not fetch URLs (and many cannot), so any methodology that lives behind a link is dead weight the moment the reader pastes the prompt. Because the prompt is stored at publish time, whatever methodology it carries is frozen and reviewable by the owner before approval — an embed is checkable, a link is not.

## The choice

Each stored "your take" prompt **embeds a condensed interview/spec protocol inline** — a self-contained version of the grill-with-docs methodology that works verbatim in any LLM chat with zero external fetches. The drafting LLM condenses the protocol from the grill-with-docs skill on the skills volume at draft time; the owner reviews the result on the draft surface, so the condensation quality is under the same approval gate as the rest of the article.

## Alternatives

- **Link out** — the prompt references a published copy of the methodology by URL. Rejected: readers' chat tools often cannot fetch, and the owner cannot review what the reader will actually see.
- **Hybrid** — embed a short version, link a fuller one. Rejected: two sources of truth, and the linked half still breaks offline.

## Consequences

- The stored prompt grows in length — the protocol's condensed form rides inside every article's tab-4 content.
- Protocol quality depends entirely on the draft-time condensation; a bad condensation ships unless the owner catches it in review.
- Skill updates on the volume do **not** retroactively change already-stored prompts — only future articles condense the newer protocol.
