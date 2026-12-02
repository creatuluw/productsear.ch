---
type: Learning
title: Windows shell gotchas for seed scripts
description: "On this Windows machine: multi-line heredocs get truncated and Python-string escapes get eaten by the python shim, so inline string surgery in seed scripts fail"
tags: [windows, seeding, gotcha]
timestamp: "2026-12-02T11:59:59.103Z"
---

# Windows shell gotchas for seed scripts

On this Windows machine: multi-line heredocs get truncated and Python-string escapes get eaten by the python shim, so inline string surgery in seed scripts fails unpredictably. Reliable pattern: write the script to a file and run it, and pre-compute JSON strings before embedding them in SQL template literals (avoids nested-template/semicolon parsing issues).
