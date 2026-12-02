-- Master switch for The Drum feature (2026-12-02 deactivation request).
-- false = whole feature dark: /feed + methodology + /feed.xml 404, nav link +
-- homepage cards hidden (derived), draws off (no approval emails), sitemap +
-- llms.txt drop the drum surfaces. Listing pages themselves stay live.
-- The old visibility flags (nav_enabled, homepage_cards_enabled) keep their
-- per-surface granularity on top of this master switch.
ALTER TABLE te9_dev.feed_settings
	ADD COLUMN IF NOT EXISTS enabled boolean NOT NULL DEFAULT true;
