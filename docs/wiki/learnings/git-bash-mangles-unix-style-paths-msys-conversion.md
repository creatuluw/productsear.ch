---
type: Learning
title: Git Bash mangles Unix-style paths (MSYS conversion)
description: Passing paths like `/skills` from Git Bash triggers MSYS path conversion, rewriting them into Windows paths and breaking CLI invocations. Disable the conversion
tags: [git-bash, windows, cli]
timestamp: "2026-12-02T13:33:52.231Z"
---

# Git Bash mangles Unix-style paths (MSYS conversion)

Passing paths like `/skills` from Git Bash triggers MSYS path conversion, rewriting them into Windows paths and breaking CLI invocations. Disable the conversion (e.g. `MSYS_NO_PATHCONV=1`) when passing POSIX-looking paths to remote/CLI tools.
