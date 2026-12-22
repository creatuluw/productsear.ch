---
type: Decision
title: Resolve drafting runs in the Railway deployment; skills deploy via Railway variables (volume fallback)
description: "Resolve drafting runs inside the Railway deployment; the te9-writing/unslop skill contents ship as Railway environment variables (SKILL_*), with the SKILLS_DIR volume as fallback — never the public repo."
tags: [resolve, deployment, railway, volume, skills, te9-writing, unslop, grill-with-docs, security]
status: accepted
timestamp: "2026-12-02T10:20:00.000Z"
resource: src/lib/server/resolve/pipeline.ts
---

# Resolve drafting runs in the Railway deployment; skills deploy via Railway variables

## Context

The resolve pipeline ([[decisions/resolve-pipeline-three-touchpoints]]) drafts articles with **te9-writing** (Proprietary, owner's personal style profile) and **unslop** (MIT) on the owner's local disk, plus **grill-with-docs** (thin dispatcher) for the "your take" tab. The repo is public, so Proprietary content must never enter git history. GitHub Actions cannot read the owner's local disk — the same conflict that made the Drum repo-obituaries in CI unusable.

## Choice

- **Processing runs in the Railway deployment**, not GitHub Actions and not a local runner.
- **Skill contents ship as Railway environment variables** (superseding the volume plan — see below): `SKILL_TE9_WRITING` (voice + de-slop workflow), `SKILL_TE9_STYLE` (full writing style profile), `SKILL_ANTISLOP` (anti-slop guardrails), `SKILL_UNSLOP` (unslop skill). Production (service `productsear.ch` on plan te9.dev) has **no volume support**, so variables are the primary carrier.
- `loadSkillGuidance()` in `src/lib/server/resolve/pipeline.ts` resolves each skill **volume-first, variables-second**: if `SKILLS_DIR` is set (local/self-hosted deployments with a mounted volume) the file is read from disk; otherwise the `SKILL_*` variable is used; if neither is available a warning lands on the reasoning trail and drafting proceeds unvoiced.
- The **owner's local disk stays the single source of truth**; when a skill changes there is an explicit **sync step** (update the Railway variable).
- The repo carries only the lookup code, never the content.

## Alternatives considered

- **Commit the skills anyway** — rejected: te9-writing is Proprietary and the repo is public.
- **Split condensed voice + secret** — rejected: the SKILL.md carries the condensed voice but the full style profile is still Proprietary and must not ship.
- **GitHub Actions with published copies** — rejected: Actions cannot read owner-local files (Drum precedent), and publishing a copy leaks the Proprietary content.
- **Local runner** — rejected: splits the pipeline off the deploy-on-push runtime and complicates the weekly cadence.

## Consequences

- A sync step is now required whenever a skill changes on the owner's disk; a stale Railway variable is the drift failure mode to watch.
- Variables have size limits — each skill is capped in the loader (`max` chars per source), so the condensed SKILL.md texts fit even the full style profile.
- Missing skills degrade gracefully: warnings are recorded on the reasoning trail and the article drafts unvoiced (see [the drafting-fallback rule](../rules/drafting-fallback-for-unvoiced-prod-deploys.md)).
- No CI drafting: the ballot/draft/digest flows all run inside the deployed service.
- Skills are never in git history; the public repo stays clean.
- See `docs/specs/resolve.md` (Execution section) and the Railway volume findings for the te9.dev plan (volumes are Pro-plan gated there — the reason variables won).
