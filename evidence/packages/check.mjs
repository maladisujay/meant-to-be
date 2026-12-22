// Would the app have asked about mistakes that really shipped? Four public requests, and the npm versions that were published for them and corrected later.
// An AI wrote the versions from the request text alone. Then the published code runs on the cases it wrote.
// cd evidence/packages && npm ci --ignore-scripts && node check.mjs
import { readFileSync } from 'node:fs';
import { play, honest, shape, same } from '../../src/core.js';
const tables = JSON.parse(readFileSync(new URL('versions.json', import.meta.url))),
  days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  get = async (name) => {
    const m = await import(name);
    return m.default && typeof m.default === 'object' ? m.default : m;
  },
  // Monday 6 January 2020 plus the start day, then the package's own function
  business = (lib) => (x) => {
    const d = lib.addBusinessDays(new Date(2020, 0, 6 + days.indexOf(x.start_day)), x.days_to_add);
    return { due_day: days[(d.getDay() + 6) % 7] };
  },
  round = (lib) => (x) => {
    const d = lib.roundToNearestMinutes(new Date(2020, 0, 1, 12, x.minutes_past, x.seconds), {
      nearestTo: 15,
      roundingMethod: x.method === 'nearest' ? 'round' : x.method,
    });
    return { goes_to_later_quarter: d.getMinutes() === 15 };
  },
  cases = [
    ['R1', 'date-fns, add business days', 'days', business],
    ['R4', 'date-fns, round down to a quarter of an hour', 'rounding', round],
  ];
for (const [id, name, pkg, adapt] of cases) {
  const T = tables[id];
  if (shape(T).length || honest(T, '').kept.length !== T.readings.length) console.log(id, 'the app would refuse these versions');
  console.log(`\n${name}`);
  for (const which of ['published', 'corrected']) {
    const run = adapt(await get(`${pkg}-${which}`));
    for (const r of T.readings) {
      const off = T.situations.filter((s) => !same(play(r, s).then, run(s.facts)));
      console.log(
        ` ${which} package, against version ${r.id} (${r.name}): ${T.situations.length - off.length} of ${T.situations.length} cases right${off.length ? `. Wrong: ${off.map((s) => `${s.text} Meant ${JSON.stringify(play(r, s).then)}, got ${JSON.stringify(run(s.facts))}`).join(' / ')}` : ''}`,
      );
    }
  }
}
// The two it misses: none of the versions says what should happen in the case that went wrong.
const [a, b] = [await import('seconds-published'), await import('seconds-corrected')];
console.log('\npretty-ms, hide the seconds, 45 seconds long:', a.default(45000, { hideSeconds: true }), '→', b.default(45000, { hideSeconds: true }));
const [c, d] = [await import('size-published'), await import('size-corrected')];
console.log('filesize, keep the zeros, 0 bytes:', c.filesize(0, { pad: true, round: 2 }), '→', d.filesize(0, { pad: true, round: 2 }));
