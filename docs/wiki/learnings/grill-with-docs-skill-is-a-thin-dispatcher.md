---
type: Learning
title: grill-with-docs skill is a thin dispatcher
description: "`E:\skills.te9.dev\grill-with-docs\SKILL.md` is not a monolithic prompt: it dispatches by calling the Skill tool twice, once for 'grilling' and once for 'domain"
tags: [skill, integration]
timestamp: "2026-12-02T09:46:39.419Z"
---

# grill-with-docs skill is a thin dispatcher

`E:\skills.te9.dev\grill-with-docs\SKILL.md` is not a monolithic prompt: it dispatches by calling the Skill tool twice, once for 'grilling' and once for 'domain-modeling', and ships an `agents/openai.yaml`. The 'your take' prompt should reference it accordingly rather than assuming a single inline prompt.
