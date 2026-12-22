---
type: Learning
title: import.meta.glob raw bundling is build-safe with adapter-node
description: "Content loaders can read files at build time via `import.meta.glob` with `query: '?raw'` rather than reading from disk at runtime; this works safely with adapte"
tags: [sveltekit, adapter-node]
timestamp: "2026-12-22T11:47:25.812Z"
---

# import.meta.glob raw bundling is build-safe with adapter-node

Content loaders can read files at build time via `import.meta.glob` with `query: '?raw'` rather than reading from disk at runtime; this works safely with adapter-node deploys.
