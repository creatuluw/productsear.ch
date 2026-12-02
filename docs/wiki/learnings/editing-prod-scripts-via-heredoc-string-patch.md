---
type: Learning
title: Editing prod scripts via heredoc/string-patch mangles escapes and unicode
description: Remote patching repeatedly failed on em-dash encoding mismatches, literal `\n` vs newline escapes, and doubled statements from splices. Prefer writing a small A
tags: [ops, editing]
timestamp: "2026-12-02T15:25:55.053Z"
---

# Editing prod scripts via heredoc/string-patch mangles escapes and unicode

Remote patching repeatedly failed on em-dash encoding mismatches, literal `\n` vs newline escapes, and doubled statements from splices. Prefer writing a small ASCII-only fixer script to a file (using chr() concatenation for tricky literals) and running it, rather than inline heredoc edits.
