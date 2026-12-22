---
type: Learning
title: Lexical half of search breaks on sentence queries due to plainto_tsquery AND
description: `plainto_tsquery` ANDs all query terms, so conversational queries like "i need to deliver a report tomorrow" leave the lexical side empty/degenerate; RRF fusion
tags: [search, postgres, rrf]
timestamp: "2026-12-02T16:07:50.488Z"
---

# Lexical half of search breaks on sentence queries due to plainto_tsquery AND

`plainto_tsquery` ANDs all query terms, so conversational queries like "i need to deliver a report tomorrow" leave the lexical side empty/degenerate; RRF fusion then adds noise and can score worse than vector-only. This is the root cause of ultra-low hit counts, compounded by the hard `RELEVANCE_FLOOR = 0.45` creating a cliff (e.g. 1 result @ 0.48) instead of a gradual drop.
