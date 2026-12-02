-- Deactivate the full Drum feature (2026-12-02, owner request).
-- Reversible: flip enabled back to true (admin console master checkbox, or this
-- UPDATE with true). Row backup taken before the flip (.work/feed-settings-backup-2026-12-02.json).
UPDATE te9_dev.feed_settings SET enabled = false, updated_at = now() WHERE id = true;
