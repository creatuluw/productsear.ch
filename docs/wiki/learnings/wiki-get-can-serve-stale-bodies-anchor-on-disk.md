---
type: Learning
title: wiki_get can serve stale bodies — anchor edits on disk reads
description: "**Symptom:** during the 2026-12-13 staleness sweep, `wiki_get` returned bodies that no longer existed on disk (old route lists, missing Update notes) while `rea"
tags: [wiki, okf, tooling-gotcha, curation]
timestamp: "2026-12-13T21:26:38.709Z"
---

# wiki_get can serve stale bodies — anchor edits on disk reads

**Symptom:** during the 2026-12-13 staleness sweep, `wiki_get` returned bodies that no longer existed on disk (old route lists, missing Update notes) while `read`/`grep`/`sed` showed refreshed content. Two `edit` calls failed atomically because the `oldText` came from the stale wiki_get rendering.

**Cause:** wiki_get appears to serve a cached/snapshot-rendered body; a concurrent session (wiki-recap / another curator) had already refreshed several concepts and regenerated snapshots between the cache build and the disk state.

**Rule:** for any wiki edit, anchor `oldText` on text taken from `read`/`grep`/`sed` of the actual `.md` file, never from `wiki_get`. Use `wiki_get` for orientation only. Also check `git status docs/wiki` first — a concurrent session may have already done (or be mid-way through) the exact rename/refresh you are about to attempt; verify on disk before duplicating work (this sweep's 10 W2 renames had all been done by a parallel session minutes earlier).
