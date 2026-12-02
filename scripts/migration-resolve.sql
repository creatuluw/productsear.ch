-- Resolve feature data core (spec docs/specs/resolve.md, 2026-12-02).
-- 4 fresh tables + a digest log; the Drum's feed_items stays untouched.

CREATE TABLE IF NOT EXISTS te9_dev.resolve_posts (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	slug text UNIQUE NOT NULL,
	title text NOT NULL,
	archetype text NOT NULL DEFAULT 'utility-other',
	status text NOT NULL DEFAULT 'drafting', -- drafting | draft | approved | published | rejected
	tabs jsonb NOT NULL DEFAULT '{}'::jsonb,
	reasoning_trail jsonb NOT NULL DEFAULT '[]'::jsonb,
	reader_sourced boolean NOT NULL DEFAULT false,
	source_suggestion_id uuid,
	publish_at timestamptz,
	approved_at timestamptz,
	published_at timestamptz,
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS te9_dev.synopsis_ballots (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	week text NOT NULL UNIQUE, -- ISO week key, e.g. 2026-W49
	synopses jsonb NOT NULL DEFAULT '[]'::jsonb,
	selected_key text,
	selected_at timestamptz,
	post_id uuid REFERENCES te9_dev.resolve_posts(id),
	created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS te9_dev.article_events (
	id bigserial PRIMARY KEY,
	post_id uuid NOT NULL REFERENCES te9_dev.resolve_posts(id) ON DELETE CASCADE,
	event_type text NOT NULL, -- view | tab_click | read_time | copy
	tab text,
	value integer,
	anon_id text,
	created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS article_events_post_idx ON te9_dev.article_events (post_id, event_type);

CREATE TABLE IF NOT EXISTS te9_dev.article_suggestions (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	kind text NOT NULL, -- solution | future_problem
	body text NOT NULL,
	archetype text,
	status text NOT NULL DEFAULT 'pending', -- pending | approved | rejected | ballot_used
	post_id uuid REFERENCES te9_dev.resolve_posts(id),
	ip_hash text,
	created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS article_suggestions_status_idx ON te9_dev.article_suggestions (status, created_at);

CREATE TABLE IF NOT EXISTS te9_dev.resolve_digest_log (
	week text PRIMARY KEY, -- ISO week key of the Friday send
	sent_at timestamptz NOT NULL DEFAULT now()
);

-- shortlist stage: the selection funnel's output (case frame + picks +
-- ranked alternates) awaiting owner review before drafting
ALTER TABLE te9_dev.resolve_posts
	ADD COLUMN IF NOT EXISTS candidates jsonb NOT NULL DEFAULT '{}'::jsonb;

-- article collection tags: corpus-grounded tags linking the article to the
-- items its solutions were chosen from (queryable article <-> items link)
ALTER TABLE te9_dev.resolve_posts
	ADD COLUMN IF NOT EXISTS article_tags text[] NOT NULL DEFAULT '{}';

-- resolve public toggle: when true, /resolve appears in the site nav for
-- everyone (not just logged-in admins) and is listed in sitemap/llms.txt
ALTER TABLE te9_dev.feed_settings
	ADD COLUMN IF NOT EXISTS resolve_public boolean NOT NULL DEFAULT false;
