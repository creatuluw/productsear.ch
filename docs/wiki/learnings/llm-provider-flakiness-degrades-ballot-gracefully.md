---
type: Learning
title: LLM provider flakiness degrades ballot gracefully
description: When both LLM providers fail (z.ai malformed JSON, gateway 503), the ballot top-up is skipped and the email ships with only the reader-sourced candidates. The "
tags: [resilience, ballot]
timestamp: "2026-12-02T13:27:29.590Z"
---

# LLM provider flakiness degrades ballot gracefully

When both LLM providers fail (z.ai malformed JSON, gateway 503), the ballot top-up is skipped and the email ships with only the reader-sourced candidates. The "fewer beats padding" rule means a 2-candidate ballot is acceptable and goes out as-is.
