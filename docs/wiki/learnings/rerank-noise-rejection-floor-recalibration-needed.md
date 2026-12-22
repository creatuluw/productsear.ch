---
type: Learning
title: Rerank noise-rejection floor recalibration needed (rerank-3-lite)
description: "The gibberish-query ceiling measured at ≈0.37 on rerank-2.5 no longer holds: rerank-3-lite scores 'asdf jkl qwerty uiop' up to **0.51**, above the 0.45 strong-m"
tags: [rerank, noise]
timestamp: "2026-12-13T21:42:17.431Z"
---

# Rerank noise-rejection floor recalibration needed (rerank-3-lite)

The gibberish-query ceiling measured at ≈0.37 on rerank-2.5 no longer holds: rerank-3-lite scores 'asdf jkl qwerty uiop' up to **0.51**, above the 0.45 strong-match floor. As a result, noise queries surface 3 'strong' + ~40 close matches (failure cluster N1).
