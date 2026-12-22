---
type: Learning
title: Trailing slash requirement for skill routes
description: "The skill route requires `trailingSlash = 'always'` in the page options, otherwise the route fails the smoke test. SvelteKit routes serving raw files need this "
tags: [sveltekit, routing]
timestamp: "2026-12-22T11:47:25.760Z"
---

# Trailing slash requirement for skill routes

The skill route requires `trailingSlash = 'always'` in the page options, otherwise the route fails the smoke test. SvelteKit routes serving raw files need this set explicitly.
