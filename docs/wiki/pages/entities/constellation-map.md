---
type: Entity
title: Constellation map
description: Constellation map
tags: [constellation-map, visualization, collections]
timestamp: "2026-12-13T22:45:09.762Z"
---

# Constellation map

# Constellation map

The corpus as a force-directed network graph at `/collections/map` — the visual answer to "what's in this data and how does it relate". Built with [LayerChart](./layerchart.md) (decision: layerchart-constellation-map).

## What it shows

- **30 constellation hubs** — the canonical archetypes, sized by live listing count, stable golden-angle OKLCH hue per slug.
- **Hub↔hub edges** — the strongest ~70 archetype co-occurrence links (a listing classified into two archetypes is a shared star; stronger links pull constellations closer).
- **Satellites (orbits)** — the newest 3 listings per archetype, dashed edges to their hubs; a listing keeps edges to ALL its archetypes so multi-constellation tools appear as bridge stars. Domain satellites were evaluated and rejected: github.com dominates every archetype, no signal.

## Details

- **Route**: `src/routes/collections/map/+page.server.ts` + `+page.svelte`
- **Data**: `src/lib/server/constellation-graph.ts` — SQL over `bookmark_archetypes` (jsonb self-join) + newest listings; in-memory cache, 10-min TTL. ~90 nodes / ~160 edges.
- **Chart**: `src/lib/components/ConstellationMap.svelte` — LayerChart `ForceSimulation` inside `Chart transform={{mode:'canvas'}}` (drag-pan, scroll/pinch zoom, inertia); zoom controls overlay; scale-invariant labels/strokes; enlarged invisible hit circles on every node (small satellites were unhittable at r=5); SSR-safe (chart mounts client-side).
- **Interaction**: hover lights up a constellation and dims the rest; tooltips show count / purpose prose; hub click → `/collections/<slug>`, satellite click → `/listings/<id>`.
- **LLM twin**: `?view=llm` handled centrally in `llms.ts` (before the `/collections/[slug]` regex!) → `constellationMapLlmView`.

## Lifecycle

- First added: 2026-12-13 (v0.1.1, commit `2ce6f39`) — designed as phase 1 of the network-graph plan (hubs + co-occurrence + orbits). Phase 2+ deferred: per-constellation similarity edges (pgvector nearest neighbors), search-driven trending overlay (needs non-test `search_events` volume).
