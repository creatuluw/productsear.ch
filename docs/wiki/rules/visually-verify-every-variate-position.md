---
type: Rule
title: Visually verify every variate position
description: svelte-check doesn't cover `.variate/` (outside `src/`), so typecheck is not enough. Always switch each position in, watch the dev server, and screenshot it (de
tags: [variate, verification]
timestamp: "2026-12-02T10:48:51.975Z"
---

# Visually verify every variate position

svelte-check doesn't cover `.variate/` (outside `src/`), so typecheck is not enough. Always switch each position in, watch the dev server, and screenshot it (desktop + key interaction state + 390px mobile) before handing off. Evidence: all six positions this turn rendered differently than a static read would suggest (e.g. dark-theme default, missing input type).
