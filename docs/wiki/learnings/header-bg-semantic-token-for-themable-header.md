---
type: Learning
title: --header-bg semantic token for themable header
description: The sticky header in `+layout.svelte` consumes a new semantic token `--header-bg` as `bg-header-bg/90` with backdrop blur — never a hardcoded color. Light = `ok
tags: [frontend, design-tokens, header]
timestamp: "2026-12-02T11:03:57.464Z"
---

# --header-bg semantic token for themable header

The sticky header in `+layout.svelte` consumes a new semantic token `--header-bg` as `bg-header-bg/90` with backdrop blur — never a hardcoded color. Light = `oklch(1 0 0)` pure white; dark = elevated navy `oklch(0.225 0.022 255)` so dark mode isn't blinding.
