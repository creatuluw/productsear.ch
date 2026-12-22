---
type: Learning
title: /tmp scripts run as CJS; project runs ESM via tsx
description: Ad-hoc Node scripts placed in /tmp fail with import errors because they're treated as CommonJS. Put eval/diagnostic tooling inside the project directory so tsx 
tags: [tooling]
timestamp: "2026-12-13T21:27:41.034Z"
---

# /tmp scripts run as CJS; project runs ESM via tsx

Ad-hoc Node scripts placed in /tmp fail with import errors because they're treated as CommonJS. Put eval/diagnostic tooling inside the project directory so tsx applies ESM handling.
