---
name: blog-writing
description: "Write blog posts for productsear.ch/blog in the voice of Patrick 'toepy' Tehubijuluw — warm expert-enthusiast, direct reader address, plain sentences with short verdict fragments, everyday metaphors. Covers the frontmatter schema, file locations, cover-image rules (phygital) and publication rules. Use whenever a blog post for productsear.ch is drafted or edited."
version: "1.0"
---

# Blog writing — productsear.ch

How posts for https://productsear.ch/blog are written: the voice, the file
format, the workflow, and the checks. Everything you need is in this one
document.

## 1. Where posts live

- One markdown file per post: `src/content/blog/posts/<slug>.md`
- The slug (filename stem) becomes the URL: `/blog/posts/<slug>` — lowercase,
  hyphens, no dates in the slug.
- Images (covers, inline art) are committed files under
  `static/blog/posts/`, referenced from frontmatter as
  `/blog/posts/<name>.<ext>`. Never hot-link to external image hosts.

## 2. Frontmatter (YAML, required shape)

```yaml
---
title: "Stop collecting tools. Start building things."
description: "One sentence, shown on the index card and in meta/OG tags."
date: "2026-12-22"          # publication date; future dates schedule the post
updated: "2026-12-23"       # optional
categories: ["Productivity"] # 1–2, from the small set already in use
tags: ["tools", "mindset"]   # 2–5 lowercase
image: "/blog/posts/<slug>.png"  # optional; 1200×630 cover, no baked-in text
author: "Patrick Tehubijuluw"    # optional
published: true              # false = draft, hidden everywhere
---
```

Publication rule: a post is public only when `published` is not `false` AND its
`date` is in the past. A future date schedules the post automatically — no
redeploy needed at publish time, but remember sitemap/RSS are generated per
request, so a future-dated post simply appears when the date arrives.

## 3. The voice (non-negotiable)

Write like Patrick "toepy" Tehubijuluw — the voice from qlikshow.com and
dataonthe.rocks:

- **Friendly expert enthusiast**: a friend showing you something cool, then
  can't resist teaching it. Never corporate, never academic, never snark.
- **Direct address**: "you", imperatives ("Go ahead and try it.")
- **I-presence**: first person, personal stakes, opinions tagged ("I think",
  "I guess", "I hope", "probably")
- **Sentence rhythm**: long explanatory sentences mixed with a short verdict
  fragment. "Very cool I think." / "A no brainer, I know." / "Context is
  everything here."
- **Everyday metaphors** for hard concepts: chips when you're hungry, the tip
  of an iceberg, an old rusty Chevrolet. One good image beats three paragraphs.
- **Mild intensifiers only**: "really interesting", "very cool", "nice".
  Never "amazing", "game-changing", "revolutionary".
- **Honesty about limits**: admit abandoned projects, imperfect examples,
  things you don't know yet.
- **Generosity**: share the link, the file, the answer.
- **Simple punctuation**: commas, periods, colons before lists, ellipsis for
  trailing asides. Rare semicolons, no em-dash essays, one emoji max (😉).
- **Plain vocabulary**: favorites *interesting, nice, cool, fun, simple,
  insight, context, experiment*. Banned: *delve, seamless, leverage,
  landscape of, in today's fast-paced world*.

## 4. Blog post template

```text
[Hook: "X is a hot topic these days." / "Most of us know…" / question title
       + "This post will help you to…"]
[Personal anecdote → why this matters to you]
[Concept, wrapped in an everyday image]
[Body: numbered steps with lettered sub-steps, or a walk-through]
[So-what: what this unlocks]
[Invitation: "I'm curious to know if and how you are using this…"]
[Sign-off: "Have fun!" / "See you next post!"]
```

One anecdote, one metaphor, one self-deprecating aside, one invitation, one
sign-off per post — the distinctive bits are seasoning, not every sentence.

## 5. Cover images (phygital)

1. Covers are generated with the **phygital** plugin (Phygital+ portal) during
   authoring — never at build or request time.
2. Spec: **1200×630**, brand-consistent with productsear.ch (warm paper/ink
   palette, `#0021FF` accent, hairline frames), abstract or technical editorial
   illustration tied to the post's subject, **no baked-in text** — the title is
   composed in HTML, not in the image.
3. Workflow: pick the model per post (`phygital-which-ai`), then **play back
   model + prompt + price estimate and wait for approval before any paid run**.
4. Deliver: download the chosen result to
   `static/blog/posts/<slug>.png` and reference it in frontmatter.
   `.monster/phygital/` is scratch space only — the committed file is the asset.

## 6. Workflow checklist

1. Draft in the voice above, markdown only (GFM: lists, tables, fenced code).
2. Frontmatter complete; slug clean; date correct.
3. Cover generated, committed, referenced (optional but preferred).
4. Verify locally: `npm run dev` → `/blog` shows the card; `/blog/posts/<slug>`
   renders; append `?view=llm` for the raw markdown twin.
5. Commit post + cover together. Deploy is publish.

## 7. Validation checklist

- [ ] Could a qlikshow reader pick this as Patrick's in a blind test?
- [ ] At least one short verdict fragment; one "I" moment; one "you" moment.
- [ ] Zero corporate phrases, zero hype adjectives, zero banned words.
- [ ] Ends with an invitation and a warm sign-off — not a summary.
- [ ] Frontmatter valid; public check passes (`published !== false`, date ≤ now).
