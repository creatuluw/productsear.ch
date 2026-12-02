import io

p = 'src/lib/server/resolve/pipeline.ts'
s = io.open(p, encoding='utf-8').read()

# 1. derivation: anchor queries to concrete tooling + forbid process drift
old = "'Write ${queryCount} diverse corpus-search queries (natural language, developer wording, different solution angles). The queries must look for TOOLS, LIBRARIES, PACKAGES or ARTICLES that SOLVE the problem - not management or process questions about it. One query per line, no numbering, no commentary.`,"
new = "'Write ${queryCount} diverse corpus-search queries (natural language, developer wording, different solution angles). The queries must look for CONCRETE TOOLING that SOLVE the problem - reporting tools, BI platforms, dashboard builders, data pipelines, automation, whatever the requirements demand. NEVER write queries about managing people, deadlines, communication, or process - only about technology that solves the need. One query per line, no numbering, no commentary.`,"
assert s.count(old) == 1, f'1 count={s.count(old)}'
s = s.replace(old, new, 1)

io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('derivation tightened')
