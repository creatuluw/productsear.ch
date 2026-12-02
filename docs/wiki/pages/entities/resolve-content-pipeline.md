---
type: Entity
title: Resolve content pipeline
description: "New feature surface at `/resolve` (soft-launched, nav-hidden). Weekly loop: Monday ballot email (5 synopses) → click → background LLM draft (te9-writing + unslo"
tags: [resolve, email, scheduler, llm]
timestamp: "2026-12-02T11:59:58.974Z"
---

# Resolve content pipeline

New feature surface at `/resolve` (soft-launched, nav-hidden). Weekly loop: Monday ballot email (5 synopses) → click → background LLM draft (te9-writing + unslop skills from `SKILLS_DIR` volume) → draft-ready email → approval gates publishing into Monday slot (lazy-published on any public load) → Friday digest with anonymous metrics + signed approve/reject links for suggestions. Runs fully in-deployment (hooks/scheduler), no GitHub Actions.
