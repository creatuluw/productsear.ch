import io

p = 'src/lib/server/resolve/pipeline.ts'
s = io.open(p, encoding='utf-8').read()

# 1. derivation prompt: concrete tooling focus + process-drift ban
old1 = 'Write ${queryCount} diverse corpus-search queries (natural language, developer wording, different solution angles). The queries must look for TOOLS, LIBRARIES, PACKAGES or ARTICLES that SOLVE the problem — not management or process questions about it. One query per line, no numbering, no commentary.'
new1 = 'Write ${queryCount} diverse corpus-search queries (natural language, developer wording, different solution angles). The queries must look for CONCRETE TOOLING that SOLVES the problem — reporting tools, BI platforms, dashboard builders, data pipelines, automation — whatever the requirements demand. NEVER write queries about managing people, deadlines, communication, or process — only about technology that solves the need. One query per line, no numbering, no commentary.'
assert s.count(old1) == 1, f'1 count={s.count(old1)}'
s = s.replace(old1, new1, 1)

# 2. analysis: brief → briefFor(candidates) + shrink ladder
old2 = """	const brief = `You are the selection analyst for a resolve article: "${problemTitle}".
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
- tags: choose 4-8 COLLECTION TAGS for the article, ONLY from the vocabulary below (the tags its corpus items actually carry) — they become the linked collection between the article and the corpus items.

TAG VOCABULARY (tag — item count):
${tagVocabList}

CANDIDATE POOL:
${candidateTable}`;

	const verdicts: Array<{ id: number; verdict: 'picked' | 'alternate' | 'dropped'; fit: number; reason: string }> = [];"""
new2 = """	const frameBlock = `CASE FRAME — the bar every candidate must clear:
GOAL: ${frame.goal}
ACCEPTANCE CRITERIA:
${frame.acceptance_criteria.map((c) => `- ${c}`).join('\\n')}
REQUIREMENTS:
${frame.requirements.map((r) => `- ${r}`).join('\\n')}`;
	const rulesBlock = `The ranking numbers tell you how well each item matched the derived search queries — they are EVIDENCE, not the decision. Judge EVERY candidate against the case frame:
- fit: 0-10, how well it helps the reader reach the goal within the criteria and requirements.
- verdict "picked": the 4 strongest candidates — the article REQUIRES at least 4 solutions with fit above 6/10 to be valid. Never pad a weak pool: if fewer than 4 candidates truly clear the bar, return only those that do and say so in overall.
- verdict "alternate": genuinely relevant but not top picks (up to 10 best of the rest, fit at least 3) — the owner may swap them in.
- verdict "dropped": fails the frame (off-topic, essay with no usable artifact, redundant, wrong audience, ...) — say why.
- ids: copy the candidate ids EXACTLY as shown after id= — they are large integers, not positions.
- reason: ONE sentence, max 120 characters.
- notes: for each "picked" id, a 1-2 sentence note for the article's Solution paths tab, written for the reader and tied to the goal.
- tags: choose 4-8 COLLECTION TAGS for the article, ONLY from the vocabulary below (the tags its corpus items actually carry) — they become the linked collection between the article and the corpus items.`;
	const briefFor = (candidates: PoolCandidate[]) => `You are the selection analyst for a resolve article: "${problemTitle}".
${frameBlock}

Below is the candidate pool from corpus search (hybrid: embeddings + full-text + rank fusion + cross-encoder rerank).
${rulesBlock}

TAG VOCABULARY (tag — item count):
${tagVocabList}

CANDIDATE POOL:
${candidates.map(
		(c, i) =>
			`${i + 1}. id=${c.listing_id} — "${c.title}" (${c.domain ?? 'unknown source'})
   purpose: ${c.purpose ?? '—'}
   tags: ${parseItemTags(c.tags).join(', ') || '—'}
   ranking: rerank=${c.rerankScore?.toFixed(3) ?? 'n/a'} · rrf=${c.rrf.toFixed(4)} · matched ${c.queryHits}/${queryCount} queries`
	)
	.join('\\n')}`;

	const verdicts: Array<{ id: number; verdict: 'picked' | 'alternate' | 'dropped'; fit: number; reason: string }> = [];"""
assert s.count(old2) == 1, f'2 count={s.count(old2)}'
s = s.replace(old2, new2, 1)

# 3. attempt 1 (JSON, full pool) → uses briefFor(pool)
old3 = "\t\t)(\n\t\t\tbrief,\n\t\t\t'Return JSON:"
assert s.count(old3) == 1, f'3 count={s.count(old3)}'
s = s.replace(old3, "\t\t)(\n\t\t\tbriefFor(pool),\n\t\t\t'Return JSON:", 1)

# 4. insert the shrink rungs after attempt 1's catch
old4 = """	} catch (e) {
		log('analysis JSON failed — trying plain-text analysis:', e);
	}

	// attempt 2 — plain text: \"id | verdict | fit | reason\""""
new4 = """	} catch (e) {
		log('analysis JSON (full pool) failed:', e);
	}

	// attempt 2 — JSON mode, top-8 by rerank: shorter output defeats truncation
	if (verdicts.length === 0) {
		try {
			await jsonPass([...pool].sort((a, b) => (b.rerankScore ?? -1) - (a.rerankScore ?? -1)).slice(0, 8));
		} catch (e) {
			log('analysis JSON (top-8) failed:', e);
		}
	}

	// attempt 3 — plain text: "id | verdict | fit | reason"
	if (verdicts.length === 0) {
		try {
			const { text } = await draftText(
				`${briefFor(pool.slice(0, 10))}

OUTPUT FORMAT (strict, one line per candidate, no other text):
id | picked | fit | reason
id | alternate | fit | reason
id | dropped | fit | reason
Every pool id must appear exactly once.`,
				'Analyze:',
				1600
			);"""
assert s.count(old4) == 1, f'4 count={s.count(old4)}'
s = s.replace(old4, new4, 1)

# 5. wrap attempt-1 into jsonPass helper (rename the direct call)
old5 = "\t// attempt 1 — JSON mode\n\ttry {\n\t\tconst { data: res } = await draftJson<{"
new5 = """	// attempt 1 — JSON mode, full pool
\tconst jsonPass = async (candidates: PoolCandidate[]): Promise<boolean> => {
\t\ttry {
\t\t\tconst { data: res } = await draftJson<{"""
assert s.count(old5) == 1, f'5 count={s.count(old5)}'
s = s.replace(old5, new5, 1)

# 6. close jsonPass: the attempt-1 block currently ends with plain-text's else chain —
#    patch: after `summary = res.overall ?? summary;` add return true + close helper,
#    and convert the trailing `} else { log('analysis JSON returned no verdicts...') }` shape
old6 = """\t\t\tsummary = res.overall ?? summary;
\t\t} else {
\t\t\tlog('analysis JSON returned no verdicts — trying plain-text analysis');
\t\t}
\t} catch (e) {
\t\tlog('analysis JSON (full pool) failed:', e);
\t}"""
new6 = """\t\t\tsummary = res.overall ?? summary;
\t\t\treturn true;
\t\t}
\t\treturn false;
\t} catch (e) {
\t\tlog('analysis JSON (full pool) failed:', e);
\t}"""
assert s.count(old6) == 1, f'6 count={s.count(old6)}'
s = s.replace(old6, new6, 1)

io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('derivation + shrink ladder applied')
