---
type: Learning
title: Unlayered CSS beats Tailwind utilities — cascade layers gotcha
description: "**Symptom:** a Tailwind utility class on an element (e.g. `focus-visible:outline-none`) appears in the built CSS and in the element's class list, yet a plain CS"
tags: [css, tailwind-v4, cascade-layers, focus-visible, debugging, productsearch]
timestamp: "2026-12-03T11:35:54.191Z"
---

# Unlayered CSS beats Tailwind utilities — cascade layers gotcha

**Symptom:** a Tailwind utility class on an element (e.g. `focus-visible:outline-none`) appears in the built CSS and in the element's class list, yet a plain CSS rule with LOWER specificity still wins.

**Cause:** Tailwind v4 wraps all utilities in `@layer utilities`. Plain custom CSS written after `@import "tailwindcss"` in `src/app.css` is **unlayered**. Per CSS cascade layers, unlayered declarations beat layered declarations regardless of specificity.

**Diagnosis method that found it:** iterate `document.styleSheets[].cssRules` in-page and list rules containing the property + whether `el.matches(selector)` is true — the utility rule simply wasn't among the *top-level* matched rules (it hides inside a `CSSLayerBlockRule`).

**Fix:** exclusions/overrides of global unlayered rules must be made **in the global rule itself** (e.g. `:not(.morph-input)` on the `:focus-visible` outline rule), not via higher-specificity utilities.

**Project instance:** search textarea vs `src/app.css` `:where(a,button,textarea,select,[tabindex]):focus-visible` outline. Historical note: when the search field was an `<input>` it was excluded from that rule by accident (no `input` in the element list); the auto-grow morph to `<textarea>` pulled it in.

**Also learned:** programmatic `el.focus()` does NOT set `:focus-visible`; real mouse clicks on text fields do. Verify focus styling via CDP `Input.dispatchMouseEvent`, not `.focus()`.
