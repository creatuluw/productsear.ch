---
type: Learning
title: No native /blog route exists; the 308 hand-off preempts ?view=llm negotiation
description: "As of this recon, productsear.ch still has no `/blog` or `/blog/[slug]` route. Blog traffic is diverted to Brainer by a 308 issued in `src/hooks.server.ts`, and"
tags: [blog, routing, hooks]
timestamp: "2026-12-22T10:29:39.867Z"
---

# No native /blog route exists; the 308 hand-off preempts ?view=llm negotiation

As of this recon, productsear.ch still has no `/blog` or `/blog/[slug]` route. Blog traffic is diverted to Brainer by a 308 issued in `src/hooks.server.ts`, and that hook runs **before** the `?view=llm` negotiation, so any LLM-twin logic for blog URLs can never fire while the redirect is in place. The only other blog touchpoints are the nav entry in `src/routes/+layout.svelte` and the external link in `llms.txt` — both would need updating when a native route lands.
