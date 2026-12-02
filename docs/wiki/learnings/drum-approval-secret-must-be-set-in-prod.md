---
type: Learning
title: DRUM_APPROVAL_SECRET must be set in prod
description: Production ballot emails contained dead links until `DRUM_APPROVAL_SECRET` was set as a Railway variable. Old ballot emails' links are dead once the secret chan
tags: [railway, drum, secrets]
timestamp: "2026-12-02T13:40:34.965Z"
---

# DRUM_APPROVAL_SECRET must be set in prod

Production ballot emails contained dead links until `DRUM_APPROVAL_SECRET` was set as a Railway variable. Old ballot emails' links are dead once the secret changes — resend rather than troubleshooting links.
