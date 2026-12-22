// Puts the saved Claude Sonnet answers into src/samples-data.js. Nothing is edited by hand except leaving out "id" and "real".
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const [g2file, buildsFile] = process.argv.slice(2),
  R = new Function(readFileSync('../app-tests/to-the-letter/requests.js', 'utf8') + ';return REQUESTS')(),
  g2 = JSON.parse(readFileSync(g2file, 'utf8'));
const take = (id) => {
    const { id: _, text, real, ...table } = R.find((r) => r.id === id);
    return { text, table };
  },
  { id: _i, text: _t, ...g2table } = g2;
const out = {
  booking: take('D1'),
  classes: take('E2'),
  basket: take('E6'),
  painless: { text: 'Cancelling should be painless. One tap, any time, and the money comes back.', table: g2table },
  mentions: take('CONFCLOUD-23015'),
  checkin: take('E1'),
};
writeFileSync(
  'src/samples-data.js',
  `// Written by Claude Sonnet 5.6 and saved, so the samples work without Rovo. Made by dev/make-samples.mjs.\nexport const TABLES = ${JSON.stringify(out, null, 1)};\nexport const OLD = ${JSON.stringify(buildsFile && existsSync(buildsFile) ? JSON.parse(readFileSync(buildsFile, 'utf8')) : {}, null, 1)};\n`,
);
