---
type: Learning
title: Deploy verification via unique copy as probe
description: To confirm Railway is serving the new build, grep production for copy that only exists in the new commit (e.g. `/feed/methodology?view=llm` returning new LLM-tw
tags: [deploy, verification, railway]
timestamp: "2026-11-25T09:48:46.977Z"
---

# Deploy verification via unique copy as probe

To confirm Railway is serving the new build, grep production for copy that only exists in the new commit (e.g. `/feed/methodology?view=llm` returning new LLM-twin text). If it renders, the deploy is live.
