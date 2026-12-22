---
type: Learning
title: "Trending signals: search_logs vs search_events"
description: `search_logs` (~599 rows) has query + result count but no matched listing ids; `search_events` stores `top_results` jsonb with actual listing ids plus `metrics`
tags: [search, analytics]
timestamp: "2026-12-13T22:14:30.525Z"
---

# Trending signals: search_logs vs search_events

`search_logs` (~599 rows) has query + result count but no matched listing ids; `search_events` stores `top_results` jsonb with actual listing ids plus `metrics` — the richer source — but was brand new (1 row) as of this turn. Trend scores should wait for real non-test volume; current search_logs is dominated by gauntlet probes (`ocr pdf` 47×, gibberish).
