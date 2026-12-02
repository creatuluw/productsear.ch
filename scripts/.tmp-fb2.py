import io

p = 'scripts/.tmp-fb.py'
s = io.open(p, encoding='utf-8').read()
# attempt-3 block: replace only the verdicts.push inner sort, keep the rest
old = "\t\t\t\treason: 'fallback: ordered by search ranking (analysis unavailable)'\n\t\t\t}))\n\t\t);"
new = "\t\t\t\treason: c.tagMatches > 0 ? 'fallback: tag-matched item, ordered by search ranking (analysis unavailable)' : 'fallback: ordered by search ranking (analysis unavailable)'\n\t\t\t}));"
# locate the attempt-3 push: it maps (c, i) — apply after finding the block
i0 = s.find("\t// attempt 3")
i1 = s.find("\t// final safety net", i0)
block = s[i0:i1]
old_block = """\t\tverdicts.push(
\t\t\t...pool.map((c, i) => ({
\t\t\t\tid: c.listing_id,
\t\t\t\tverdict: (i < 3 ? 'picked' : i < 13 ? 'alternate' : 'dropped') as 'picked' | 'alternate' | 'dropped',
\t\t\t\tfit: Math.max(1, 8 - i),
\t\t\t\treason: 'fallback: ordered by search ranking (analysis unavailable)'
\t\t\t}))
\t\t);"""
new_block = """\t\tconst ranked = [...pool]
\t\t\t.sort((a, b) => b.tagMatches - a.tagMatches || (b.rerankScore ?? -1) - (a.rerankScore ?? -1))
\t\t\t.map((c, i) => ({ c, i }));
\t\tverdicts.push(
\t\t\t...ranked.map(({ c, i }) => ({
\t\t\t\tid: c.listing_id,
\t\t\t\tverdict: (i < 3 ? 'picked' : i < 13 ? 'alternate' : 'dropped') as 'picked' | 'alternate' | 'dropped',
\t\t\t\tfit: Math.max(1, 8 - i),
\t\t\t\treason: c.tagMatches > 0 ? 'fallback: tag-matched item, ordered by search ranking (analysis unavailable)' : 'fallback: ordered by search ranking (analysis unavailable)'
\t\t\t}))
\t\t);"""
assert block.count(old_block) == 1, 'attempt3 block not found'
s = s[:i0] + s[i0:i1].replace(old_block, new_block, 1) + s[i1:]

# patch 2: final safety net tag-first ordering
old2 = """\tif (picked.length === 0 && pool.length > 0) {
\t\tlog('all analysis passes ended with empty picks — ranking-order fallback');
\t\tpicked = pool
\t\t\t.slice(0, 3)
\t\t\t.map((c) => ({ listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: 5, reason: 'fallback: top-ranked by search (analysis came up empty)' }));
\t\talternates = pool
\t\t\t.filter((c) => !picked.some((p) => p.listing_id === c.listing_id))
\t\t\t.slice(0, 10)
\t\t\t.map((c) => ({ listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: 4, reason: 'fallback: ranked lower by search' }));
\t\tsummary = 'ranking-order fallback — analysis passes came up empty; review picks carefully';
\t}"""
new2 = """\tif (picked.length === 0 && pool.length > 0) {
\t\tlog('all analysis passes ended with empty picks — ranking-order fallback');
\t\tconst ranked = [...pool].sort((a, b) => b.tagMatches - a.tagMatches || (b.rerankScore ?? -1) - (a.rerankScore ?? -1));
\t\tpicked = ranked
\t\t\t.slice(0, 3)
\t\t\t.map((c) => ({ listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: 5, reason: 'fallback: top-ranked by search (analysis came up empty)' }));
\t\talternates = ranked
\t\t\t.filter((c) => !picked.some((p) => p.listing_id === c.listing_id))
\t\t\t.slice(0, 10)
\t\t\t.map((c) => ({ listing_id: c.listing_id, title: c.title, url: c.url, domain: c.domain, note: c.purpose?.slice(0, 200) ?? c.title, fit: 4, reason: 'fallback: ranked lower by search' }));
\t\tsummary = 'ranking-order fallback — analysis passes came up empty; review picks carefully';
\t}"""
assert s.count(old2) == 1, 'P2 not found'
s = s.replace(old2, new2, 1)

# patch 3: articleTags deepest fallback
old3 = """\tlet articleTags = [...new Set(rawTags.map(normalize))].filter((t) => vocabFreq.has(t)).slice(0, 8);
\tif (articleTags.length < 4) {
\t\tfor (const [t] of [...vocabFreq.entries()].sort((a, b) => b[1] - a[1])) {
\t\t\tif (!articleTags.includes(t)) articleTags.push(t);
\t\t}
\t}
\treturn { picked, alternates, articleTags, trail, summary };"""
new3 = """\tlet articleTags = [...new Set(rawTags.map(normalize))].filter((t) => vocabFreq.has(t)).slice(0, 8);
\tfor (const [t] of [...vocabFreq.entries()].sort((a, b) => b[1] - a[1])) {
\t\tif (articleTags.length >= 4) break;
\t\tif (!articleTags.includes(t)) articleTags.push(t);
\t}
\t// deepest fallback: the corpus's most-used tags overall (still tags the
\t// items in the db actually carry - never invented)
\tif (articleTags.length < 4) {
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
assert s.count(old3) == 1, 'P3 not found'
s = s.replace(old3, new3, 1)

# patch 4: sql import at top
if "import { sql } from 'drizzle-orm';" not in s:
    s = s.replace("import { draftJson, draftText } from '../feed/llm';", "import { sql } from 'drizzle-orm';\nimport { draftJson, draftText } from '../feed/llm';", 1)

io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('all fallback fixes applied')
