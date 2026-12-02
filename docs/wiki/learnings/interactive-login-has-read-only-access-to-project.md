---
type: Learning
title: Interactive login has read-only access to project writes
description: The user's interactive `railway login` could read the project but not write (volumes, variables) — this appears to be a workspace-role or plan restriction, not 
tags: [railway, permissions]
timestamp: "2026-12-02T13:46:12.980Z"
---

# Interactive login has read-only access to project writes

The user's interactive `railway login` could read the project but not write (volumes, variables) — this appears to be a workspace-role or plan restriction, not a CLI bug. Pasting variables via the dashboard bypasses this limitation.
