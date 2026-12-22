// Do three AIs that can't see each other build a real ticket the same way? node dev/real-tickets-score.mjs [show]
import { readFileSync } from 'node:fs';
import { load } from '../src/run.js';
import { describe } from '../src/core.js';
const dir = 'evidence/real-tickets',
  tickets = JSON.parse(readFileSync(`${dir}/tickets.json`)),
  code = [1, 2, 3].map((n) =>
    Object.fromEntries(
      readFileSync(`${dir}/build_${n}.mjs`, 'utf8')
        .split(/^export const /m)
        .slice(1)
        .map((x) => [x.match(/^\w+/)[0].replace('_', '-'), load('export const ' + x).run]),
    ),
  );
const z = { tickets: 0, versions: 0, builtDifferently: 0, cases: 0, casesBuiltDifferently: 0 },
  rows = [];
for (const [key, t] of Object.entries(tickets)) {
  z.tickets++;
  z.versions += t.table.readings.length;
  const off = [];
  for (const s of t.table.situations) {
    z.cases++;
    const got = code.map((c) => {
      const r = c[key](s.facts);
      return Object.fromEntries(Object.keys(t.table.results).map((k) => [k, r[k]]));
    });
    if (new Set(got.map((g) => JSON.stringify(g))).size > 1) {
      off.push([s.text, got.map((g) => describe(t.table, t.table.readings, s, g))]);
      z.casesBuiltDifferently++;
    }
  }
  if (off.length) z.builtDifferently++;
  rows.push([key, t, off]);
}
console.log(JSON.stringify(z, null, 1));
for (const [key, t, off] of rows)
  if (off.length) {
    console.log(`\n${key} (${t.votes} votes) ${t.title}`);
    if (process.argv[2]) for (const [text, says] of off) console.log(`  ${text}\n    ${says.join(' | ')}`);
  }
