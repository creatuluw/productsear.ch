---
type: Learning
title: Deactivating a feature touches agent-facing surfaces too
description: The llms.ts markdown dispatcher serves hook content *before* routes run, so any feature gate on routes must also be applied there, plus llms.txt, RSS discovery 
tags: [llms.txt, rss, feature-flags]
timestamp: "2026-12-02T09:29:50.637Z"
---

# Deactivating a feature touches agent-facing surfaces too

The llms.ts markdown dispatcher serves hook content *before* routes run, so any feature gate on routes must also be applied there, plus llms.txt, RSS discovery headers (Link header in hooks.server.ts + <link> in app.html), and sitemap. Agents/crawlers otherwise still see traces of a "deactivated" feature.
