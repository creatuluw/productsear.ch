---
type: Rule
title: Verify CSS fixes with a real CDP click, not specificity reasoning
description: When a style fix 'should' win on specificity, don't trust source inspection or computed-style reasoning — deploy and drive the real page. Programmatic focus doe
tags: [css, testing, cdp, verification]
timestamp: "2026-12-03T11:36:09.195Z"
---

# Verify CSS fixes with a real CDP click, not specificity reasoning

When a style fix 'should' win on specificity, don't trust source inspection or computed-style reasoning — deploy and drive the real page. Programmatic focus doesn't trigger `:focus-visible`, so reproduction requires a genuine CDP `Input.dispatchMouseEvent` click on the element, then read computed styles/screenshot as ground truth. Evidence: two 'winning' fixes looked correct on paper but only the in-page click test exposed the cascade-layers conflict.
