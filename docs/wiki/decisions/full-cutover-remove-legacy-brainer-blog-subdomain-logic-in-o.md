---
type: Decision
title: "Full cutover: remove legacy Brainer/blog-subdomain logic in one pass"
description: "Q14 was settled in favor of an immediate, complete cutover rather than a parallel-run or staged migration. All previous-version logic — including the old Braine"
tags: [adr, migration, cleanup]
timestamp: "2026-12-22T11:21:00.117Z"
---

# Full cutover: remove legacy Brainer/blog-subdomain logic in one pass

Q14 was settled in favor of an immediate, complete cutover rather than a parallel-run or staged migration. All previous-version logic — including the old Brainer integration and the blog-subdomain routing/handling — is to be stripped out in this same pass, leaving only the new blog implementation.

Recorded in **ADR 0001**, which was updated to reflect that the old code paths are deleted, not deprecated-but-kept behind a flag. Anything from the previous version still referenced by docs, config, or tests must therefore be removed or rewritten rather than preserved as a compatibility shim.
