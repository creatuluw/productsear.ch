import io

p = 'src/lib/server/resolve/pipeline.ts'
s = io.open(p, encoding='utf-8').read()

# analysis: shrink-retry ladder — attempt 1 full pool JSON, attempt 2 top-8
# JSON (shorter output defeats truncation), attempt 3 plain-text top-8,
# attempt 4 ranking order
old = """\tconst brief = `You are the selection analyst for a resolve article: "${problemTitle}".
CASE FRAME — the bar every candidate must clear:
GOAL: ${frame.goal}
ACCEPTANCE CRITERIA:
${frame.acceptance_criteria.map((c) => `- ${c}`).join('\\n')}
REQUIREMENTS:
${frame.requirements.map((r) => `- ${r}`).join('\\n')}

Below is the FULL candidate pool from corpus search (hybrid: embeddings + full-text + rank fusion + cross-encoder rerank). The ranking numbers tell you how well each item matched the derived search queries — they are EVIDENCE, not the decision. Judge EVERY candidate against the case frame:
- fit: 0-10, how well it helps the reader reach the goal within the criteria and requirements.
- verdict "picked": the 4 strongest candidates — the article REQUIRES at least 4 solutions with fit above 6/10 to be valid. Never pad a weak pool: if fewer than 4 candidates truly clear the bar, return only those that do and say so in overall.
- verdict "alternate": genuinely relevant but not top picks (up to 10 best of the rest, fit at least 3) — the owner may swap them in.
- verdict "dropped": fails the frame (off-topic, essay with no usable artifact, redundant, wrong audience, ...) — say why.
- ids: copy the candidate ids EXACTLY as shown after id= — they are large integers, not positions.
- reason: ONE sentence, max 120 characters.
- notes: for each "picked" id, a 1-2 sentence note for the article's Solution paths tab, written for the reader and tied to the goal.

CANDIDATE POOL:
${candidateTable}`;

\tconst verdicts: Array<{ id: number; verdict: 'picked' | 'alternate' | 'dropped'; fit: number; reason: string }> = [];"""
new = """\tconst frameBlock = `CASE FRAME — the bar every candidate must clear:
GOAL: ${frame.goal}
ACCEPTANCE CRITERIA:
${frame.acceptance_criteria.map((c) => `- ${c}`).join('\\n')}
REQUIREMENTS:
${frame.requirements.map((r) => `- ${r}`).join('\\n')}`;
\tconst rulesBlock = `The ranking numbers tell you how well each item matched the derived search queries — they are EVIDENCE, not the decision. Judge EVERY candidate against the case frame:
- fit: 0-10, how well it helps the reader reach the goal within the criteria and requirements.
- verdict "picked": the 4 strongest candidates — the article REQUIRES at least 4 solutions with fit above 6/10 to be valid. Never pad a weak pool: if fewer than 4 candidates truly clear the bar, return only those that do and say so in overall.
- verdict "alternate": genuinely relevant but not top picks (up to 10 best of the rest, fit at least 3) — the owner may swap them in.
- verdict "dropped": fails the frame (off-topic, essay with no usable artifact, redundant, wrong audience, ...) — say why.
- ids: copy the candidate ids EXACTLY as shown after id= — they are large integers, not positions.
- reason: ONE sentence, max 120 characters.
- notes: for each "picked" id, a 1-2 sentence note for the article's Solution paths tab, written for the reader and tied to the goal.
- tags: choose 4-8 COLLECTION TAGS for the article, ONLY from the vocabulary below (the tags its corpus items actually carry) — they become the linked collection between the article and the corpus items.`;
\tconst briefFor = (candidates: PoolCandidate[]) => `You are the selection analyst for a resolve article: "${problemTitle}".
${frameBlock}

Below is the candidate pool from corpus search (hybrid: embeddings + full-text + rank fusion + cross-encoder rerank).
${rulesBlock}

TAG VOCABULARY (tag — item count):
${tagVocabList}

CANDIDATE POOL:
${candidates.map(
\t\t(c, i) =>
\t\t\t`${i + 1}. id=${c.listing_id} — "${c.title}" (${c.domain ?? 'unknown source'})
   purpose: ${c.purpose ?? '—'}
   tags: ${parseItemTags(c.tags).join(', ') || '—'}
   ranking: rerank=${c.rerankScore?.toFixed(3) ?? 'n/a'} · rrf=${c.rrf.toFixed(4)} · matched ${c.queryHits}/${queryCount} queries`
\t\t)
\t\t.join('\\n')}`;

\tconst verdicts: Array<{ id: number; verdict: 'picked' | 'alternate' | 'dropped'; fit: number; reason: string }> = [];"""
assert s.count(old) == 1, f'brief count={s.count(old)}'
s = s.replace(old, new, 1)

# replace attempt-1 + attempt-2 blocks with the 4-rung ladder
old2 = """\t// attempt 1 — JSON mode
\ttry {
\t\tconst { data: res } = await draftJson<{
\t\t\tanalysis: Array<{ id: number; verdict: 'picked' | 'alternate' | 'dropped'; fit: number; reason: string }>;
\t\t\toverall: string;
\t\t\tnotes: Array<{ id: number; note: string }>;
\t\t}>(
\t\t\tbrief,
\t\t\t'Return JSON: {"analysis":[{"id":123,"verdict":"picked","fit":8,"reason":"..."}],"overall":"2 sentences on the pool as a whole","notes":[{"id":123,"note":"..."}],"tags":["...","..."]} — EVERY pool id must appear exactly once in analysis; tags = 4-8 collection tags from the vocabulary only.',
\t\t\t1800
\t\t);
\t\tif (Array.isArray(res.analysis) && res.analysis.length > 0) {
\t\t\tverdicts.push(...res.analysis);
\t\t\tfor (const n of Array.isArray(res.notes) ? res.notes : []) noteById.set(n.id, n.note);
\t\t\tif (Array.isArray(res.tags)) articleTags = res.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 8);
\t\t\tsummary = res.overall ?? summary;
\t\t} else {
\t\t\tlog('analysis JSON returned no verdicts — trying plain-text analysis');
\t\t}
\t} catch (e) {
\t\tlog('analysis JSON failed — trying plain-text analysis:', e);
\t}

\t// attempt 2 — plain text: "id | verdict | fit | reason"
\tif (verdicts.length === 0) {
\t\ttry {
\t\t\tconst { text } = await draftText(
\t\t\t\t`${brief}

OUTPUT FORMAT (strict, one line per candidate, no other text):
id | picked | fit | reason
id | alternate | fit | reason
id | dropped | fit | reason
Every pool id must appear exactly once.`,
\t\t\t\t'Analyze:',
\t\t\t\t1600
\t\t\t);"""
new2 = """\t// selection passes — a ladder that shrinks the pool each rung: long
\t// outputs truncate on both providers, so each retry asks for less
\tconst jsonPass = async (candidates: PoolCandidate[]): Promise<boolean> => {
\t\tconst { data: res } = await draftJson<{
\t\t\tanalysis: Array<{ id: number; verdict: 'picked' | 'alternate' | 'dropped'; fit: number; reason: string }>;
\t\t\toverall: string;
\t\t\tnotes: Array<{ id: number; note: string }>;
\t\t\ttags: string[];
\t\t}>(
\t\t\tbriefFor(candidates),
\t\t\t'Return JSON: {"analysis":[{"id":123,"verdict":"picked","fit":8,"reason":"..."}],"overall":"2 sentences on the pool as a whole","notes":[{"id":123,"note":"..."}],"tags":["...","..."]} — EVERY pool id must appear exactly once in analysis; tags = 4-8 collection tags from the vocabulary only.',
\t\t\t1800
\t\t);
\t\tif (Array.isArray(res.analysis) && res.analysis.length > 0) {
\t\t\tverdicts.push(...res.analysis);
\t\t\tfor (const n of Array.isArray(res.notes) ? res.notes : []) noteById.set(n.id, n.note);
\t\t\tif (Array.isArray(res.tags)) articleTags = res.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 8);
\t\t\tsummary = res.overall ?? summary;
\t\t\treturn true;
\t\t}
\t\treturn false;
\t};

\t// attempt 1 — JSON mode, full pool
\ttry {
\t\tawait jsonPass(pool);
\t} catch (e) {
\t\tlog('analysis JSON (full pool) failed:', e);
\t}

\t// attempt 2 — JSON mode, top-8 by rerank (shorter output defeats truncation)
\tif (verdicts.length === 0) {
\t\ttry {
\t\t\tawait jsonPass([...pool].sort((a, b) => (b.rerankScore ?? -1) - (a.rerankScore ?? -1)).slice(0, 8));
\t\t} catch (e) {
\t\t\tlog('analysis JSON (top-8) failed:', e);
\t\t}
\t}

\t// attempt 3 — plain text: "id | verdict | fit | reason"
\tif (verdicts.length === 0) {
\t\ttry {
\t\t\tconst { text } = await draftText(
\t\t\t\t`${briefFor(pool.slice(0, 10))}

OUTPUT FORMAT (strict, one line per candidate, no other text):
id | picked | fit | reason
id | alternate | fit | reason
id | dropped | fit | reason
Every pool id must appear exactly once.`,
\t\t\t\t'Analyze:',
\t\t\t\t1600
\t\t\t);"""
assert s.count(old2) == 1, f'2 count={s.count(old2)}'
s = s.replace(old2, new2, 1)

io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('shrink ladder applied')
