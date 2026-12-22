---
type: Learning
title: llms.ts interceptor claims /collections/<slug> routes
description: A central LLM-views interceptor in `llms.ts` matches `/collections/<slug>` before the collections page, so new collection-style routes like `/collections/map` m
tags: [routing, llm-views, gotcha]
timestamp: "2026-12-13T22:45:51.771Z"
---

# llms.ts interceptor claims /collections/<slug> routes

A central LLM-views interceptor in `llms.ts` matches `/collections/<slug>` before the collections page, so new collection-style routes like `/collections/map` must get an explicit branch there or `?view=llm`-style requests fall through to the `[slug]` route and 404 ("unknown archetype").
