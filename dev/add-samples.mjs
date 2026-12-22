// Adds the saved Claude Sonnet answers for the software, business and specialist teams to src/samples-data.js. Nothing is edited by hand except leaving out "id".
// node dev/add-samples.mjs [builds.json]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { TABLES } from '../src/samples-data.js';
const Q = JSON.parse(readFileSync('dev/samples/requests.json', 'utf8')),
  out = { ...TABLES };
for (const n of [1, 2, 3, 4])
  for (const { id, ...table } of JSON.parse(readFileSync(`dev/samples/versions_${n}.json`, 'utf8')))
    out[id] = { text: Q[id], table };
const more = process.argv[2] && existsSync(process.argv[2]) ? JSON.parse(readFileSync(process.argv[2], 'utf8')) : {};
writeFileSync(
  'src/samples-data.js',
  `// Written by Claude Sonnet 5.6 and saved, so the samples work without Rovo. Made by dev/make-samples.mjs and dev/add-samples.mjs.\nexport const TABLES = ${JSON.stringify(out, null, 1)};\nexport const OLD = ${JSON.stringify({ ...OLD, ...more }, null, 1)};\n`,
);
console.log(Object.keys(out).length, 'samples,', Object.keys({ ...OLD, ...more }).length, 'with builds');
