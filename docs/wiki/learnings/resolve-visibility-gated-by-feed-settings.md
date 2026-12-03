---
type: Learning
title: Resolve visibility gated by feed_settings.resolve_public
description: "The `/resolve` hub is soft-launched: RSS, sitemap, and llms.txt entries are always live, but the global nav link only appears for logged-in admins unless `feed_"
tags: [resolve, feature-flags, nav]
timestamp: "2026-12-02T19:51:02.685Z"
---

# Resolve visibility gated by feed_settings.resolve_public

The `/resolve` hub is soft-launched: RSS, sitemap, and llms.txt entries are always live, but the global nav link only appears for logged-in admins unless `feed_settings.resolve_public` is true. Flipping the toggle takes effect immediately without a deploy.

The public URL itself (`/resolve`) is never blocked — the toggle only controls nav visibility.
