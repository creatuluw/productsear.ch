-- Retro-fix drum copy for an external audience (2026-11-28):
--   1. The reader questions below each card were written in internal editorial
--      voice ("graveyard material", "tell the curator"). Rewrite the stored ones —
--      generators only shape future draws, published items and pending drafts
--      keep whatever was baked in at draft time.
--   2. House vocabulary: readers never see "corpus" — it's "the collection".
-- Published items are what /feed shows; drafts still go out through approval
-- email, so both get fixed. Historic signals columns untouched (internal).

UPDATE te9_dev.feed_items
SET body = replace(body::text,
	'Still relevant — or graveyard material?',
	'Does it still hold up — or has the internet moved on?')::jsonb
WHERE body->>'question' = 'Still relevant — or graveyard material?';

UPDATE te9_dev.feed_items
SET body = replace(body::text,
	'Know something the corpus is missing? Tell the curator.',
	'Which of these gaps would you want filled?')::jsonb
WHERE body->>'question' = 'Know something the corpus is missing? Tell the curator.';

UPDATE te9_dev.feed_items
SET body = replace(body::text,
	'Where would you have walked instead?',
	'Which hop surprised you?')::jsonb
WHERE body->>'question' = 'Where would you have walked instead?';

-- LLM-drafted boss questions vary by role ("For product managers — worth a demo?")
UPDATE te9_dev.feed_items
SET body = regexp_replace(body::text, 'For [^"]+ — worth a demo\?', 'What would your boss say?')::jsonb
WHERE body->>'question' LIKE '%— worth a demo?';

-- Vocabulary sweep inside stored bodies: corpus → collection
UPDATE te9_dev.feed_items
SET body = replace(body::text, 'corpus', 'collection')::jsonb
WHERE body::text LIKE '%corpus%';
