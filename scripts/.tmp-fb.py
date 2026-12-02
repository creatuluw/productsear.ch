import io

p = 'src/lib/server/resolve/pipeline.ts'
s = io.open(p, encoding='utf-8').read()

# 1. fallback picks prefer tag-matching items (tagMatches desc, then rerank)
old = """	// attempt 3 — ranking order (both analysis passes came up empty)
	if (verdicts.length === 0) {
		log('no verdicts from either analysis pass — falling back to ranking order');
		verdicts.push(
			...pool.map((c, i) => ({
				id: c.listing_id,
				verdict: (i < 3 ? 'picked' : i < 13 ? 'alternate' : 'dropped') as 'picked' | 'alternate' | 'dropped',
				fit: Math.max(1, 8 - i),
				reason: 'fallback: ordered by search ranking (analysis unavailable)'
			}))
		);
		summary = 'ranking-order fallback — analysis unavailable; review picks carefully';
	}"""
new = """	// attempt 3 — ranking order (both analysis passes came up empty), but
	// tag-matching items (frame-aligned corpus tags) jump the queue: they are
	// the most defensible picks when the LLM analysis is unavailable
	if (verdicts.length === 0) {
		log('no verdicts from either analysis pass — falling back to ranking order');
		const ranked = [...pool]
			.sort((a, b) => b.tagMatches - a.tagMatches || (b.rerankScore ?? -1) - (a.rerankScore ?? -1))
			.map((c, i) => ({ c, i }));
		verdicts.push(
			...ranked.map(({ c, i }) => ({
				id: c.listing_id,
				verdict: (i < 3 ? 'picked' : i < 13 ? 'alternate' : 'dropped') as 'picked' | 'alternate' | 'dropped',
				fit: Math.max(1, 8 - i),
				reason: c.tagMatches > 0 ? 'fallback: tag-matched item, ordered by search ranking (analysis unavailable)' : `fallback: ordered by search ranking (analysis unavailable)`
			}))
		);
		summary = 'ranking-order fallback — analysis unavailable; review picks carefully';
	}"""
assert s.count(old) == 1, f'1 count={s.count(old)}'
s = s.replace(old, new, 1)

# 2. final safety net: same tag-first ordering
old = """	// final safety net: every path above must end with a reviewable shortlist —
	// an empty one falls back to ranking order with honest labeling
	if (picked.length === 0 && pool.length > 0) {
		log('all analysis passes ended with empty picks — ranking-order fallback');
		picked = pool
			.slice(0, 3)
			.map((c) => ({ listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: 5, reason: 'fallback: top-ranked by search (analysis came up empty)' }));
		alternates = pool
			.filter((c) => !picked.some((p) => p.listing_id === c.listing_id))
			.slice(0, 10)
			.map((c) => ({ listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: 4, reason: 'fallback: ranked lower by search' }));
		summary = 'ranking-order fallback — analysis passes came up empty; review picks carefully';
	}"""
new = """	// final safety net: every path above must end with a reviewable shortlist —
	// an empty one falls back to ranking order with honest labeling. Tag-matched
	// items jump the queue: they are the most defensible LLM-free picks.
	if (picked.length === 0 && pool.length > 0) {
		log('all analysis passes ended with empty picks — ranking-order fallback');
		const ranked = [...pool].sort((a, b) => b.tagMatches - a.tagMatches || (b.rerankScore ?? -1) - (a.rerankScore ?? -1));
		picked = ranked
			.slice(0, 3)
			.map((c) => ({ listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: 5, reason: 'fallback: top-ranked by search (analysis came up empty)' }));
		alternates = ranked
			.filter((c) => !picked.some((p) => p.listing_id === c.listing_id))
			.slice(0, 10)
			.map((c) => ({ listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: 4, reason: 'fallback: ranked lower by search' }));
		summary = 'ranking-order fallback — analysis passes came up empty; review picks carefully';
	}"""
assert s.count(old) == 1, f'2 count={s.count(old)}'
s = s.replace(old, new, 1)

# 3. articleTags: fill from pool item tag frequency + corpus-wide top tags
old = """\tconst normalize = (t: string) => t.trim().toLowerCase();
\tlet articleTags = [...new Set(rawTags.map(normalize))].filter((t) => vocabFreq.has(t)).slice(0, 8);
\tif (articleTags.length < 4) {
\t\tfor (const [t] of [...vocabFreq.entries()].sort((a, b) => b[1] - a[1])) {
\t\t\tif (!articleTags.includes(t)) articleTags.push(t);
\t\t}
\t}
\treturn { picked, alternates, articleTags, trail, summary };"""
new = """\tconst normalize = (t: string) => t.trim().toLowerCase();
\tlet articleTags = [...new Set(rawTags.map(normalize))].filter((t) => vocabFreq.has(t)).slice(0, 8);
\tfor (const [t] of [...vocabFreq.entries()].sort((a, b) => b[1] - a[1])) {
\t\tif (articleTags.length >= 4) break;
\t\tif (!articleTags.includes(t)) articleTags.push(t);
\t}
\t// deepest fallback: the corpus's most-used tags overall (still tags the
\t// items in the db actually carry - never invented)
\tif (articleTags.length < 4) {
\t\tconst { db } = await import('../db');
\t\tconst corpusTags = await db.execute<{ tags: string | null }>(sql`
\t\t\tSELECT tags FROM te9_dev.bookmarks WHERE tags IS NOT NULL AND tags <> '' LIMIT 400`);
\t\tconst freq = new Map<string, number>();
\t\tfor (const r of corpusTags) {
\t\t\tfor (const t of parseItemTags(r.tags)) freq.set(t, (freq.get(t) ?? 0) + 1);
\t\t}
\t\tfor (const [t] of [...freq.entries()].sort((a, b) => b[1] - a[1])) {
\t\t\tif (articleTags.length >= 6) break;
\t\t\tif (!articleTags.includes(t)) articleTags.push(t);
\t\t}
\t}
\tarticleTags = [...new Set(articleTags)].slice(0, 8);
\treturn { picked, alternates, articleTags, trail, summary };"""
assert s.count(old) == 1, f'3 count={s.count(old)}'
s = s.replace(old, new, 1)

# 4. sql import needed in analyzeCandidates scope — pipeline already imports sql? check top
if "import { sql } from 'drizzle-orm';" not in s:
    s = s.replace("import { draftJson, draftText } from '../feed/llm';", "import { sql } from 'drizzle-orm';\nimport { draftJson, draftText } from '../feed/llm';", 1)

io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('fallback fixes applied')
