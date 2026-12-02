---
type: Learning
title: String-patch edits lose to encoding drift; use edit tool
description: Repeated string-patching of source files kept failing due to encoding drift (non-ASCII/smart-quote drift in the file vs patch markers). Line-based splicing with
tags: [tooling, editing]
timestamp: "2026-12-02T17:35:16.825Z"
---

# String-patch edits lose to encoding drift; use edit tool

Repeated string-patching of source files kept failing due to encoding drift (non-ASCII/smart-quote drift in the file vs patch markers). Line-based splicing with ASCII-only markers also proved unreliable.

The edit tool with exact current strings from the file was reliable throughout. Prefer it over hand-built string replacement for modifying this codebase's files.
