---
type: Learning
title: Drum's deactivation shapes resolve's ops model
description: The Drum (previous daily generation pipeline) was deactivated because daily generation plus approval email gates were too much maintenance. Resolve's production
tags: [ops, content-pipeline]
timestamp: "2026-12-02T09:46:39.441Z"
---

# Drum's deactivation shapes resolve's ops model

The Drum (previous daily generation pipeline) was deactivated because daily generation plus approval email gates were too much maintenance. Resolve's production workflow must be decided explicitly (hand-written vs hybrid vs machine + email gate) since it dictates whether Drum plumbing (`feed_items`, drafting, email approval) can be reused or a fresh content model is needed.
