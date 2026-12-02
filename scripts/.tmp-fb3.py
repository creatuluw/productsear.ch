import io

p = 'src/lib/server/resolve/pipeline.ts'
s = io.open(p, encoding='utf-8').read()

# P3: locate the articleTags fill block programmatically
needle = 'articleTags = [...new Set(rawTags.map(normalize))].filter((t) => vocabFreq.has(t)).slice(0, 8);'
i0 = s.find(needle)
assert i0 > 0, 'articleTags line not found'
end_ = s.find('return { picked, alternates, articleTags, trail, summary };', i0)
assert end_ > i0

new_block = needle + """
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
""" + '\n\treturn { picked, alternates, articleTags, trail, summary };'
# the old text between needle and the return is the vocabFreq fill loop — replace it
old_seg = s[i0:end_]
# rebuild: keep only the return line from the old segment
ret_line = [l for l in old_seg.split('\n') if l.strip().startswith('return { picked')][0]
new_seg = new_block + '\n' + ret_line
s = s[:i0] + new_seg + s[end_ + len(ret_line):]

# P4: sql import at top
if "import { sql } from 'drizzle-orm';" not in s:
    s = s.replace("import { draftJson, draftText } from '../feed/llm';", "import { sql } from 'drizzle-orm';\nimport { draftJson, draftText } from '../feed/llm';", 1)

io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('P3+P4 applied')
