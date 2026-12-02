---
type: Learning
title: Concurrent sessions can interleave commits on main
description: A second session landed commit `06234c0` (resolve fix) after this session's earlier `38f024f`, so later commits sit on top of unrelated work. Before committing,
tags: [git, workflow]
timestamp: "2026-12-02T12:32:32.408Z"
---

# Concurrent sessions can interleave commits on main

A second session landed commit `06234c0` (resolve fix) after this session's earlier `38f024f`, so later commits sit on top of unrelated work. Before committing, rebase/inspect HEAD — history may contain other sessions' commits.
