---
type: Learning
title: Windows console codepage can break status prints without affecting the underlying write
description: A file write landed successfully even though the accompanying Python status print crashed due to console codepage limitations (non-ASCII output on Windows). A p
tags: [windows, gotcha]
timestamp: "2026-12-02T14:11:04.339Z"
---

# Windows console codepage can break status prints without affecting the underlying write

A file write landed successfully even though the accompanying Python status print crashed due to console codepage limitations (non-ASCII output on Windows). A print failure does not imply the write failed; verify the artifact itself rather than trusting the print error.
