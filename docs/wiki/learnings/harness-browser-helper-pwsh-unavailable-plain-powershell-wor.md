---
type: Learning
title: "Harness browser helper: pwsh unavailable, plain PowerShell works"
description: On this Windows environment, the browser-harness skill's `pwsh` (PowerShell Core) launch fails; fall back to `powershell` (Windows PowerShell) and check the act
tags: [tooling]
timestamp: "2026-12-14T08:31:58.292Z"
---

# Harness browser helper: pwsh unavailable, plain PowerShell works

On this Windows environment, the browser-harness skill's `pwsh` (PowerShell Core) launch fails; fall back to `powershell` (Windows PowerShell) and check the actual helper API rather than assuming a documented invocation shape.
