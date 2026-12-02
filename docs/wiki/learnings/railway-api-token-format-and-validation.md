---
type: Learning
title: Railway API token format and validation
description: Valid Railway API tokens start with `railway_` and are longer than ~52 characters; a 52-char token failing even `whoami` indicates it was truncated or created a
tags: [railway, devops]
timestamp: "2026-12-02T13:46:12.946Z"
---

# Railway API token format and validation

Valid Railway API tokens start with `railway_` and are longer than ~52 characters; a 52-char token failing even `whoami` indicates it was truncated or created at the wrong scope. Tokens are created via dashboard under the workspace (Settings → API Tokens).
