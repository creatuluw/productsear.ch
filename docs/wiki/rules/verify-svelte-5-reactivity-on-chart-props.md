---
type: Rule
title: Verify Svelte 5 reactivity on chart props
description: When passing graph/simulated data into LayerChart components, capture props into `$derived` structures rather than module-level constants — otherwise Svelte 5 f
tags: [svelte5, reactivity, layerchart]
timestamp: "2026-12-13T22:45:51.847Z"
---

# Verify Svelte 5 reactivity on chart props

When passing graph/simulated data into LayerChart components, capture props into `$derived` structures rather than module-level constants — otherwise Svelte 5 flags a non-reactive capture warning and updates won't propagate.
