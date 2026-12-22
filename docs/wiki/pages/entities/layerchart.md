---
type: Entity
title: LayerChart
description: LayerChart
tags: [layerchart, visualization, frontend, dependencies]
timestamp: "2026-12-13T22:45:25.744Z"
---

# LayerChart

# LayerChart

The Svelte 5 charting library powering the [constellation-map](./constellation-map.md) — composable chart components with built-in layout and interaction contexts.

## Why it matters

Chosen over AnyChart (commercial license) and SveltePlot (no force layout) because it ships both a force-graph layout AND canvas-mode pan/zoom as library primitives — the infinite-canvas requirement mapped 1:1 (decision: layerchart-constellation-map).

## Details

- **Package**: `layerchart@^2.16.0` (npm), peer `svelte ^5.57.0` (project bumped svelte 5.56.4 → 5.61.0 for this). d3-force + d3-shape installed explicitly alongside.
- **Key imports used**: `Chart`, `Circle`, `Link`, `Layer`, `Text`, `Tooltip` from `'layerchart'`; `ForceSimulation` from `'layerchart/force'`; forces from `'d3-force'`.
- **Infinite canvas**: `transform={{ mode: 'canvas', scrollMode: 'scale', scaleExtent, inertia }}` + `clip` on `<Chart>` → drag-pan, wheel/pinch zoom, `context.transform.zoomIn()/zoomOut()/reset()/zoomTo()`.
- **Gotchas learned**:
  - `Text` takes content via a `value` prop — children render empty.
  - Marks re-render on state changes; give small nodes enlarged invisible hit circles (r≥10) rather than relying on the visible radius.
  - Labels/strokes must be divided by `context.transform.scale` to stay scale-invariant under canvas zoom.
  - `Chart` children snippet accepts plain HTML overlays (zoom buttons) — position absolute over the chart.
- **Styling**: mark fills accept CSS vars and `oklch()` strings, so the instrument-grade token system (and dark theme) carries straight through SVG.

## Lifecycle

- First added: 2026-12-13 (v0.1.1) for the [constellation-map](./constellation-map.md).
