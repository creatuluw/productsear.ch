---
type: Learning
title: "Blog nav visibility is flagless — content-as-code vs Resolve's DB soft-launch flag"
description: "The main nav already carries a `blog` pill pointing at the external `https://blog.productsear.ch`; native `/blog` replaces that href in the layout's `surfaces` "
tags: [blog, navigation, launch, content-as-code]
timestamp: "2026-12-22T11:05:28.364Z"
---

# Blog nav visibility is flagless — content-as-code vs Resolve's DB soft-launch flag

The main nav already carries a `blog` pill pointing at the external `https://blog.productsear.ch`; native `/blog` replaces that href in the layout's `surfaces` array (desktop + mobile).

Resolve was soft-launched *nav-hidden via a DB flag*, but the blog is **content-as-code and has no flag**, so visibility rides the deploy instead. Proposed direction (pending user confirmation): put the `blog` pill live in the main nav from day one at the same position as the old external pill, show a plain empty state on the index until posts exist, and seed at least one post in the initial build so `/blog` is never empty on launch.
