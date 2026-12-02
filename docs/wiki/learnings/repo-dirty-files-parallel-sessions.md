---
type: Learning
title: Repo carries dirty files from other parallel sessions
description: "The working tree contains changes from multiple concurrent sessions: `src/app.css` and the layout were reverted to git HEAD to restore the old style, while `src"
tags: [git, workflow]
timestamp: "2026-12-02T11:24:02.455Z"
---

# Repo carries dirty files from other parallel sessions

The working tree contains changes from multiple concurrent sessions: `src/app.css` and the layout were reverted to git HEAD to restore the old style, while `src/routes/+page.svelte` (catalog home) remains uncommitted alongside pre-existing feed/wiki edits that belong to other sessions. When committing home-page work, scope commits to only the files this session touched — don't sweep in unrelated dirty files.
