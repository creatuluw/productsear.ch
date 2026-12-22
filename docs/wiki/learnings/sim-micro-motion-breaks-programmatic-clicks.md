---
type: Learning
title: Sim micro-motion breaks programmatic clicks on small nodes
description: "In force-simulated graphs, nodes drift between locate and click, so small satellites (~5px targets) miss while large hubs (~30px) hit. Fix pattern: add larger i"
tags: [testing, playwright, layerchart]
timestamp: "2026-12-13T22:45:51.705Z"
---

# Sim micro-motion breaks programmatic clicks on small nodes

In force-simulated graphs, nodes drift between locate and click, so small satellites (~5px targets) miss while large hubs (~30px) hit. Fix pattern: add larger invisible hit-area circles behind every node and click with freshly recomputed coordinates. Also check that tooltip overlay layers don't intercept pointer events after hover.
