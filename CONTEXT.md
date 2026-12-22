# productsear.ch

Semantic bookmark search over ~4.8k listings, plus a weekly "resolve" problem-blog feature now being designed and a native markdown blog under `/blog`. This glossary pins the language used while designing resolve and the blog.

## Language

**Resolve**:
The weekly problem-blog feature — each post walks a reader from a stated problem to a reusable spec.
_Avoid_: blog, The Drum

**Blog**:
The human-authored publication at `/blog` — its front page is the index at `/blog`, and every post lives under `/blog/posts/<slug>`. Its own surface and nav item, separate from Resolve (which stays a separate nav item at `/resolve`).
_Avoid_: Resolve, The Drum

**Blog post**:
A markdown file with YAML frontmatter committed to the repo, rendered at `/blog/posts/<slug>`.
_Avoid_: article, essay, resolve post

**Blog image**:
A cover or inline image generated with the phygital plugin during authoring and committed under `static/blog/posts/`; never generated at build or request time.
_Avoid_: runtime-generated image, Brainer image

**Blog writing skill**:
The self-contained guide for writing blog posts — embeds the `writing-like-patrick` voice rules and the blog workflow, and is served as pure text at `/blog/skill/`.
_Avoid_: style guide, prompt page

**Blog front**:
The `/blog` index page — reverse-chronological list of published blog posts with category and tag filters and no search or pagination in v1.
_Avoid_: blog home, blog landing

**Blog slug**:
The markdown filename stem of a blog post, used as the last segment of `/blog/posts/<slug>`.
_Avoid_: post id, url id

**Resolve post**:
A structured article with five tabs: problem, solution paths, the spec, "your take", and suggest.
_Avoid_: blog post, article, essay

**Problem (tab)**:
Tab 1 — intro and synopsis of the week's problem.

**Solution paths (tab)**:
Tab 2 — how the problem could be solved using packages/articles from the corpus collection.

**The spec (tab)**:
Tab 3 — a high-level spec anyone can copy-feed to an LLM, with references, shape, and patterns to help an LLM get started.

**Your take (tab)**:
Tab 4 — the **grilling prompt tab**: a reader-addressed prompt derived from the full article that the reader pastes into their own LLM, wired to the grill-with-docs interview methodology, so the reader generates a spec with their own situation and expertise baked in.
_Avoid_: my take, reader webform

**Suggest (tab)**:
Tab 5 — the single reader webform: readers submit solution ideas for this article's problem AND/OR problems they want covered in future resolve articles (one intake, both kinds); the intake is reported back in the weekly digest.
_Avoid_: feedback, comments, your take

**Reasoning trail**:
The draft's captured provenance for Tab 2 — every corpus query the drafting agent ran, the candidates each query returned, and the pick/drop rationale per item; inspectable on the draft surface.
_Avoid_: provenance log, search history

**Draft surface**:
The owner-facing editor for a resolve article in the making — edit tab content, manage (add/remove/swap) corpus picks, and read the reasoning trail before approving.
_Avoid_: draft page, preview screen

**Synopsis ballot**:
The email the LLM sends the owner with 5 resolve synopses before any article is written; the owner clicks one to trigger drafting.
_Avoid_: topic picker, proposal list

**Reader-sourced**:
A resolve topic that originated from a reader's Suggest submission (rather than machine top-up) and is therefore credited explicitly in the article's Problem prose.
_Avoid_: user-submitted, crowd topic

**resolve_posts**:
The dedicated table holding one resolve article per row — the five tabs as tab-structured JSONB plus per-article archetype, status, and publish metadata.
_Avoid_: feed_items reuse, resolve_articles

**article_events**:
The dedicated table of anonymous per-article analytics events (views, tab clicks, per-tab read time, copy-to-clipboard usage).
_Avoid_: metrics table, analytics log

**article_suggestions**:
The dedicated table of reader submissions from the Suggest webform, carrying both kinds (solution ideas for the article's problem and future-article problems); each submission is classified to an archetype and tracked through pending → approved → ballot-used states, surfacing for approval in the digest cockpit.
_Avoid_: feedback, topic queue

**synopsis_ballots**:
The dedicated table holding each week's 5-synopsis ballot; the owner's click on a candidate row triggers drafting, and each candidate carries a reader-vs-machine source flag plus credit metadata.
_Avoid_: ballot table, topic proposals

**Digest cockpit**:
The weekly digest email acting as the owner's single operations surface — anonymous metrics, pending reader suggestions awaiting approval, and the approved reader stream — so metrics, moderation, and reader intake ride one touchpoint.
_Avoid_: Resolve digest, weekly recap, stats report

**Publish gate**:
The owner's approve click — the only action that makes a resolve post eligible to publish; nothing publishes without it.
_Avoid_: publish trigger, go-live

**Publish slot**:
The preferred Monday window when approved-and-waiting fresh resolve posts publish; approved-midweek drafts queue for the next Monday slot instead of publishing immediately.
_Avoid_: publish day, release window

**Skills volume**:
The Railway-mounted directory holding te9-writing, unslop, and grill-with-docs for the resolve pipeline; synced from the owner's local disk by an explicit push step and never committed to the public repo.
_Avoid_: skills dir, skill folder, mounted skills

**Resolve hub**:
The `/resolve` index page listing published resolve posts — a standalone, nav-hidden soft-launch surface reachable by URL, RSS, sitemap, and llms.txt.
_Avoid_: resolve blog index, resolve landing page

**Soft launch**:
The resolve release posture — shipped at a nav-hidden `/resolve` hub plus RSS, included in sitemap and llms.txt, discoverable by URL/search/agents but not yet in the main nav; the nav entry flips on later via a one-line layout flag.
_Avoid_: dark launch, beta, private beta

**Editorial identity**:
The target visual style for resolve — a magazine/blog-like reading experience (larger type, reading-first tab layout, own accent treatment) reached via a post-launch design-variant pass, expressed within the site's token system.
_Avoid_: resolve theme, blog styling

**Example dialogue**: "The **synopsis ballot** landed with five candidates — I clicked the 'false data' one, the full draft came back, I hit approve, and this week's **digest cockpit** shows readers spending the most time on **solution paths** and two pending **suggest** entries about API auth waiting on my approve."
