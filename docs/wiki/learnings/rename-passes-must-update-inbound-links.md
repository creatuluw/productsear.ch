---
type: Learning
title: Rename passes must update inbound links
description: A prior session's filename-shortening pass renamed files but not inbound links, leaving stale long-filename links across entity pages (plus wrong `../../` depth
tags: [wiki, links]
timestamp: "2026-11-25T09:38:49.727Z"
---

# Rename passes must update inbound links

A prior session's filename-shortening pass renamed files but not inbound links, leaving stale long-filename links across entity pages (plus wrong `../../` depth in learnings/decisions links). Always run the link validator after any wiki rename pass and fix both stale-name and wrong-depth links.
