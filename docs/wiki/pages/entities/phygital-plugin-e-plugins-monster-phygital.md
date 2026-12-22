---
type: Entity
title: "phygital plugin (E:\\plugins.monster\\phygital)"
description: "The phygital plugin in the `E:\\plugins.monster` plugin tree is the image/video/audio generation plugin for this project. Its `phygital-generate` skill drives th"
tags: [plugins, phygital, assets, media-generation]
timestamp: "2026-12-22T11:00:39.404Z"
---

# phygital plugin (E:\plugins.monster\phygital)

The phygital plugin in the `E:\plugins.monster` plugin tree is the image/video/audio generation plugin for this project. Its `phygital-generate` skill drives the Phygital+ API through a schema → generate → poll → download flow, and by convention writes deliverables to `.monster/phygital/`.

Generation consumes paid credits, so it is an authoring-time step only — never something invoked at build or request time. Assets that ship are downloaded out of `.monster/phygital/` into the repo (it stays scratch).
