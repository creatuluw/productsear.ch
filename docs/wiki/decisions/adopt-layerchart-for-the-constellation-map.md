---
type: Decision
title: Adopt LayerChart for the constellation map (network graph on an infinite canvas)
description: Context
tags: [constellation-map, layerchart, visualization, frontend]
status: accepted
timestamp: "2026-12-13T22:45:09.766Z"
resource: src/lib/components/ConstellationMap.svelte
---

# Adopt LayerChart for the constellation map (network graph on an infinite canvas)

## Context

The owner asked for a network-graph visualization of the corpus (archetypes, orbits, constellations, trends) styled after the AnyChart network-graph blog post, then asked to build it with an open-source Svelte library (svelteplot.dev or layerchart.com) on an infinite pan/zoom canvas.

## The choice

**LayerChart 2.16** (`layerchart` npm) for the constellation map at `/collections/map`, bumped svelte 5.56.4 → 5.61.0 to satisfy its `^5.57.0` peer range.

## Why LayerChart over the alternatives

- **AnyChart (original reference)**: commercial license — free CDN build shows a trial watermark and commercial use needs a paid license. Rejected for a public product surface.
- **SveltePlot**: no force-layout primitive; would need d3-force glue + hand-rolled marks and tooltips.
- **LayerChart**: Svelte 5 native (runes/snippets), ships `ForceSimulation` (`layerchart/force`, wraps d3-force) AND `TransformContext` canvas mode — `transform={{ mode: 'canvas', scrollMode: 'scale' }}` on `<Chart>` gives drag-pan, wheel/pinch zoom, inertia, `zoomIn/zoomOut/reset/zoomTo`, and `clip` for free. The infinite-canvas requirement mapped 1:1 onto library primitives.

## Consequences

- d3-force is used directly alongside LayerChart's `ForceSimulation` (link/charge/collide/center forces configured in `ConstellationMap.svelte`).
- Canvas-mode gotchas learned: LayerChart `Text` takes content via a `value` prop (not children); node hit areas need enlarged invisible circles (small satellites were near-impossible to hover/click at r=5); labels/strokes must be divided by `context.transform.scale` to stay scale-invariant; Chart children snippet accepts HTML overlays (zoom buttons).
- Trending overlay (search-driven votes) is deliberately deferred until `search_events` accumulates non-test volume.

## Alternatives considered

AnyChart (licensing), SveltePlot (no force), ECharts (not Svelte-native, heavier), hand-rolled d3-force + SVG (more glue than LayerChart).
