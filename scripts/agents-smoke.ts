import 'dotenv/config';
import { hybridSearch } from '../src/lib/server/search.js';

for (const q of ['coding agent harness', 'AI coding agent', 'maka apache coding agent']) {
  const t0 = Date.now();
  const r = await hybridSearch(q);
  console.log(`\n=== "${q}" strong=${r.total} took=${Date.now() - t0}ms baseline=${r.rerankBaseline?.toFixed(3)}`);
  r.results.slice(0, 10).forEach((x, i) =>
    console.log(`  ${i + 1}. [${x.rerankScore?.toFixed(3)}] ${x.url.slice(0, 80)}`)
  );
  const urls = r.results.map((x) => x.url.replace(/[?#].*$/, '').toLowerCase());
  for (const want of ['github.com/apache/maka', 'github.com/cline/cline', 'zot.sh']) {
    const i = urls.findIndex((u) => u.includes(want));
    console.log(`  ${want}: ${i === -1 ? 'not in top-20' : '#' + (i + 1)}`);
  }
}
