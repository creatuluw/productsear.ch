---
type: Decision
title: Resolve drafting runs in the Railway deployment; skills ride a Railway volume, never the public repo
description: "Resolve drafting runs inside the Railway deployment; the te9-writing/unslop/grill-with-docs skills ride a Railway volume synced from the owner's disk and never enter the public repo."
tags: [resolve, deployment, railway, volume, skills, te9-writing, unslop, grill-with-docs, security]
status: accepted
timestamp: "2026-12-02T10:20:00.000Z"
---

# Resolve drafting runs in the Railway deployment; skills ride a Railway volume

## Context

The resolve pipeline ([[decisions/resolve-pipeline-three-touchpoints]]) drafts articles with **te9-writing** (Proprietary, owner's personal style profile) and **unslop** (MIT) on the owner's local disk, plus **grill-with-docs** (thin dispatcher) for the "your take" tab. The repo is public, so Proprietary content must never enter git history. GitHub Actions cannot read the owner's local disk — the same conflict that made the Drum repo-obituaries in CI unusable.

## Choice

- **Processing runs in the Railway deployment**, not GitHub Actions and not a local runner.
- **All three skills live on a Railway volume** mounted into the deployment and injected outside git.
- The **owner's local disk stays the single source of truth**; when a skill changes there is an explicit **sync step** (push to the volume).
- The volume path is read from the environment (e.g. `SKILLS_DIR`), so the repo carries only the lookup, never the content.

## Alternatives considered

- **Commit the skills anyway** — rejected: te9-writing is Proprietary and the repo is public.
- **Split condensed voice + secret** — rejected: the SKILL.md carries the condensed voice but the full style profile is still Proprietary and must not ship.
- **GitHub Actions with published copies** — rejected: Actions cannot read owner-local files (Drum precedent), and publishing a copy leaks the Proprietary content.
- **Local runner** — rejected: splits the pipeline off the deploy-on-push runtime and complicates the weekly cadence.

## Consequences

- A sync step is now required whenever a skill changes on the owner's disk; stale-volume drift is a real failure mode to watch.
- `lint.mjs` (from te9-writing) needs Node 20+ — the Railway image must provide it.
- No CI drafting: the ballot/draft/digest flows all run inside the deployed service.
- Skills are never in git history; the public repo stays clean.
- See the **skills volume** glossary entry and `docs/specs/resolve.md` (Execution section).
