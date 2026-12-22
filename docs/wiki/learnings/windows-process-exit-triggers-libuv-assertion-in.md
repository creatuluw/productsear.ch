---
type: Learning
title: Windows process.exit triggers libuv assertion in probe scripts
description: Probe/eval scripts that call `process.exit` on Windows can surface a trailing libuv assertion during teardown. This is a script-only artifact — production code 
tags: [windows, tooling]
timestamp: "2026-12-02T16:21:58.007Z"
---

# Windows process.exit triggers libuv assertion in probe scripts

Probe/eval scripts that call `process.exit` on Windows can surface a trailing libuv assertion during teardown. This is a script-only artifact — production code never calls `process.exit`, so it can be ignored in probe output.
