---
type: Rule
title: Interpret repeated invalid gate as corpus thinness
description: If the selection gate returns `valid=false` across 2+ consecutive runs, treat it as evidence the collection lacks strong candidates for that topic (e.g. reporti
tags: [pipeline, gate, workflow]
timestamp: "2026-12-02T17:00:11.806Z"
---

# Interpret repeated invalid gate as corpus thinness

If the selection gate returns `valid=false` across 2+ consecutive runs, treat it as evidence the collection lacks strong candidates for that topic (e.g. reporting/BI), and fix by enriching the corpus (add sources → sync → re-run selection) or promoting trusted alternates — not by loosening the ≥4 items >6/10 rule.
