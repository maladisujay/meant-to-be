// Adds the harder cases Claude Sonnet wrote (dev/samples/harder.json) to the samples. A case is kept only if it has every fact and the versions give different results in it.
// node dev/add-hard.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { TABLES } from '../src/samples-data.js';
import { waysFor, shape } from '../src/core.js';
const N = JSON.parse(readFileSync('dev/samples/harder.json', 'utf8'));
for (const [k, list] of Object.entries(N)) {
  const T = TABLES[k.replace(/[\[\]]/g, '')].table;
  for (const s of list) {
    const n = T.situations.length + 1,
      ok = Object.keys(T.facts).every((f) => typeof s.facts[f] === typeof T.situations[0].facts[f]),
      ways = ok ? waysFor(T.readings, s) : [];
    const keep = ok && ways.length > 1 && !T.situations.some((x) => x.text === s.text) && n <= 8;
    console.log(keep ? 'kept' : 'DROPPED', k, s.text, ways.map((w) => w.readings.join('')).join('|'));
    if (keep) T.situations.push({ id: 's' + n, text: s.text, facts: s.facts });
  }
  const bad = shape({ ...T });
  if (bad.length) console.log('SHAPE', k, bad);
}
writeFileSync(
  'src/samples-data.js',
  `// Written by Claude Sonnet 5.6 and saved, so the samples work without Rovo. Made by dev/make-samples.mjs, dev/add-samples.mjs and dev/add-hard.mjs.\nexport const TABLES = ${JSON.stringify(TABLES, null, 1)};\nexport const OLD = ${JSON.stringify(OLD, null, 1)};\n`,
);
