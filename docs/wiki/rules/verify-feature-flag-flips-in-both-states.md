---
type: Rule
title: Verify feature-flag flips in both states on a test port before deploy
description: When flipping a feature off/on via settings flag, run a prod build on a local test port and verify the ON state renders fully and the OFF state is dark (grep fo
tags: [testing, deploy]
timestamp: "2026-12-02T09:29:50.675Z"
---

# Verify feature-flag flips in both states on a test port before deploy

When flipping a feature off/on via settings flag, run a prod build on a local test port and verify the ON state renders fully and the OFF state is dark (grep for feature references, hit the gated routes). Catches leftover references (e.g. an HTML comment match is acceptable; real traces are not) before the change is live.
