---
type: Learning
title: Ballot email had hardcoded copy and LLM-instruction leak
description: Email intro was hardcoded as "Five resolve synopses" regardless of count sent, and candidate (a)'s synopsis leaked raw LLM-instruction text ("Expand into a full
tags: [email, templates, bugfix]
timestamp: "2026-12-02T13:38:14.255Z"
---

# Ballot email had hardcoded copy and LLM-instruction leak

Email intro was hardcoded as "Five resolve synopses" regardless of count sent, and candidate (a)'s synopsis leaked raw LLM-instruction text ("Expand into a full problem synopsis"). Fixed in commit `c205526`.
