---
type: Learning
title: Two-layer deactivation pattern for periodic features
description: "House precedent (Digest, then Drum): layer 1 is a master settings gate in the DB (`feed_settings.enabled`) so code stays deployed and reversible; layer 2 is `gh"
tags: [feature-flags, crons, ops]
timestamp: "2026-12-02T09:29:50.660Z"
---

# Two-layer deactivation pattern for periodic features

House precedent (Digest, then Drum): layer 1 is a master settings gate in the DB (`feed_settings.enabled`) so code stays deployed and reversible; layer 2 is `gh workflow disable <cron>.yml` on GitHub (status `disabled_manually`). Re-enabling needs no deploy: admin console toggle + `gh workflow enable`.
