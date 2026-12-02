---
type: Learning
title: Ballot email token mismatch bug and fix
description: "Ballot email choice links were signed with `HMAC(ballotId)` while the action route verified `HMAC(ballotId:key)`, so every choose-link bounced regardless of sec"
tags: [email, hmac, ballot]
timestamp: "2026-12-02T14:19:58.560Z"
---

# Ballot email token mismatch bug and fix

Ballot email choice links were signed with `HMAC(ballotId)` while the action route verified `HMAC(ballotId:key)`, so every choose-link bounced regardless of secrets. Fix (`51aec5b`): the action route now accepts both token forms.
