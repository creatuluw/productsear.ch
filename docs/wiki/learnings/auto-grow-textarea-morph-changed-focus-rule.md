---
type: Learning
title: Auto-grow textarea morph silently changed focus-rule scope
description: "The global `:where(...):focus-visible` rule in app.css never applied to the search box when it was an `<input>` — inputs simply weren't in the rule's element li"
tags: [css, morph-input, focus-visible]
timestamp: "2026-12-03T11:36:09.167Z"
---

# Auto-grow textarea morph silently changed focus-rule scope

The global `:where(...):focus-visible` rule in app.css never applied to the search box when it was an `<input>` — inputs simply weren't in the rule's element list, so it was excluded by accident. The auto-grow morph that swaps it to a `<textarea>` pulled it into the rule's scope, re-introducing the full outline. The fix is an explicit `:not(.morph-input)` in the global rule. Lesson: element-type swaps in component morphing can silently change which global selectors match.
