-- migration-agent-guard.sql — agent guard (tarpit + probe logging) tables for
-- productsear.ch (2026-12-28). Idempotent (IF NOT EXISTS everywhere).
-- Dry-run first:  npx tsx scripts/run-sql.ts scripts/migration-agent-guard.sql
-- Apply for real: npx tsx scripts/run-sql.ts scripts/migration-agent-guard.sql --commit
--
-- agent_events: one append-only row per detected unwanted-agent behavior.
-- event_type: trap_decoy (hit a hidden 403 decoy) · trap_entry (followed the
-- leak into the tar pit) · probe (>=400 on an auth/admin/api surface) ·
-- probe_sweep (404 burst) · rate_outlier (request-rate outlier).
-- Resolution loop: mark an IP's events reviewed from /admin/guard.

CREATE TABLE IF NOT EXISTS te9_dev.agent_events (
	id bigserial PRIMARY KEY,
	created_at timestamptz NOT NULL DEFAULT now(),
	ip text NOT NULL,
	user_agent text,
	path text NOT NULL,
	method text NOT NULL,
	status int,
	event_type text NOT NULL,
	detail jsonb NOT NULL DEFAULT '{}'::jsonb,
	reviewed boolean NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS agent_events_created_idx
	ON te9_dev.agent_events (created_at DESC);

CREATE INDEX IF NOT EXISTS agent_events_ip_idx
	ON te9_dev.agent_events (ip, created_at DESC);

CREATE INDEX IF NOT EXISTS agent_events_type_idx
	ON te9_dev.agent_events (event_type, created_at DESC);
