---
type: Learning
title: Railway token truncation gotcha
description: A previously supplied RAILWAY_TOKEN was 52 chars and truncated, causing API auth failures. Valid Railway tokens start with `railway_` and must be copied in full
tags: [railway, deploy]
timestamp: "2026-12-02T13:50:37.964Z"
---

# Railway token truncation gotcha

A previously supplied RAILWAY_TOKEN was 52 chars and truncated, causing API auth failures. Valid Railway tokens start with `railway_` and must be copied in full into the local `.env` before Railway ops can run.
