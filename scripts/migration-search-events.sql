-- Search events: one row per executed search with its matched results and
-- quality metrics, so the search system can be sharpened from real traffic
-- later (re-rank threshold tuning, failure analysis, eval-set building).
-- Complements te9_dev.search_logs (summary row) — additive, no consumers change.

CREATE TABLE IF NOT EXISTS te9_dev.search_events (
	id bigserial PRIMARY KEY,
	query text NOT NULL,
	source text NOT NULL,                -- web | api | llm
	took_ms int NOT NULL DEFAULT 0,
	total int NOT NULL DEFAULT 0,        -- strong matches above the relevance floor
	close_total int NOT NULL DEFAULT 0,  -- close-match tier count
	pool_limited boolean NOT NULL DEFAULT false,
	rerank_model text,
	top_results jsonb NOT NULL DEFAULT '[]', -- up to 20 entries: {id,title,url,score}
	metrics jsonb NOT NULL DEFAULT '{}',     -- {scoreMax, scoreTop5Mean, strongCount, closeCount}
	created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS search_events_created_at_idx ON te9_dev.search_events (created_at DESC);
CREATE INDEX IF NOT EXISTS search_events_query_idx ON te9_dev.search_events (query);
