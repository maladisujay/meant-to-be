// Adds one of the 36 real tickets as a sample: JSDCLOUD-10908, with its text from Atlassian's public tracker and the versions an AI wrote for it (evidence/real-tickets).
// Two of its cases had the same facts as another one, so they are left out. It isn't counted in the 75 meanings. node dev/add-real.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { TABLES } from '../src/samples-data.js';
const t = JSON.parse(readFileSync('evidence/real-tickets/tickets.json'))['JSDCLOUD-10908'].table,
  seen = new Set(),
  situations = [t.situations[1], ...t.situations].filter((s) => {
    const k = JSON.stringify(s.facts);
    return !seen.has(k) && seen.add(k);
  });
const share = {
  text: 'Hide the "Share With" Field at Customer Portal Fields\nHide the "Share with" field from the Portal. This is not necessarily Mandatory for users. It sends annoying emails to all organization member. Please add an option to hide it as this is confusing to the users.',
  table: {
    can_play: true,
    real: true,
    actor: 'Customer',
    action: 'Create request',
    facts: t.facts,
    results: t.results,
    situations,
    readings: t.readings,
    lines: [],
  },
};
const head = readFileSync('src/samples-data.js', 'utf8')
  .split('\n')[0]
  .replace(/ and dev\/add-hard\.mjs\.$/, ', dev/add-hard.mjs and dev/add-real.mjs.');
writeFileSync(
  'src/samples-data.js',
  `${head}\nexport const TABLES = ${JSON.stringify({ ...TABLES, share }, null, 1)};\n`,
);
console.log(Object.keys(TABLES).length, situations.map((s) => s.id).join());
