---
type: Learning
title: LayerChart Text uses `value` prop, not children
description: LayerChart's `Text` component takes its content via a `value` prop — passing label text as a Svelte child renders an empty (invisible) node. This silently produ
tags: [layerchart, svelte, gotcha]
timestamp: "2026-12-13T22:45:51.581Z"
---

# LayerChart Text uses `value` prop, not children

LayerChart's `Text` component takes its content via a `value` prop — passing label text as a Svelte child renders an empty (invisible) node. This silently produced invisible hub labels until diagnosed.
