---
type: Learning
title: "W2 rename playbook: 92-slug sweep touched 5 surfaces"
description: "Full cleanup of >50-char stems (2026-11-20) established this repo's rename playbook — every W2 fix must cover all five surfaces or links silently break:"
tags: [wiki, okf, maintenance, renames]
timestamp: "2026-11-25T09:41:30.425Z"
---

# W2 rename playbook: 92-slug sweep touched 5 surfaces

Full cleanup of >50-char stems (2026-11-20) established this repo's rename playbook — every W2 fix must cover all five surfaces or links silently break:

1. **Files** — `mv` the `.md` (git detects renames on add; no `git mv` needed). New stem = old stem cut at the last `-` before position 50, trailing fragment words (t/s/a/the/not/…) dropped, trailing `-` stripped. Never recompute from the title.
2. **References across all `docs/wiki/**/*.md`** — sorted-longest-first perl replace with boundary guards `(?<![A-Za-z0-9_-])OLD(?![A-Za-z0-9_-])`. **Keys must be bare slugs, never `dir/slug`** — a directory-prefixed key eats the folder segment out of every `](../decisions/…)` link target (this bit once: 455 corrupted ids in the snapshots).
3. **Snapshots** — `docs/wiki/wiki.js` and `docs/wiki/wiki-viewer.html` embed concept ids verbatim; they need the same replacement pass (455+ hits each on the sweep).
4. **`docs/wiki/changelog/YYYY-MM.jsonl`** embeds slugs in entry text — same pass.
5. **`index.md` + `memory.md`** — regenerate themselves on `wiki_mark_synced`, but only if concept frontmatter descriptions are current.

Also: `src/` may reference wiki paths in provenance comments (`src/lib/server/og.ts` did) — include `src/lib` in the grep scope.

Gotchas: wikilinks written against untruncated titles (`[[rules/foo-plus-a-proceed]]` vs slug `foo-plus-a-procee`) never resolve and are invisible to W4 (validator only checks markdown links) — convert them to relative markdown links when touched. And the linter caps stems at 50 while slugify truncates titles at 60, so any ~50+ char title collides again; keep new concept titles <50 chars.
