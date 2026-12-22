// Would the AI's own tests have caught its mistakes? The same AI wrote 6 tests for each of its 75 programs, seeing the request, the visible answers and its own code.
// A program is wrong when it differs from the meaning in some of 3,000 random cases without a zero. node dev/own-tests.mjs evidence/code
import { readFileSync } from 'node:fs';
import { TABLES } from '../src/samples-data.js';
import { CODE } from '../src/samples-code.js';
import { play, same, hunt } from '../src/core.js';
import { load } from '../src/run.js';
import { wrong } from './wrong.mjs';
const dir = process.argv[2],
  z = {
    programs: 0,
    tests: 0,
    unusable: 0,
    wrong: 0,
    ownTestsAllPass: 0,
    ownTestsExpectTheMistake: 0,
    appFindsIt: 0,
    testsExpectingTheMistake: 0,
    right: 0,
    rightButOwnTestFails: 0,
  },
  quiet = [];
for (const n of [1, 2, 3, 4]) {
  const all = JSON.parse(readFileSync(`${dir}/tests_${n}.json`));
  for (const [id, tests] of Object.entries(all)) {
    const T = TABLES[id].table,
      rd = T.readings[n - 1],
      kind = CODE[id][rd.id].second ? 'second' : 'first',
      p = load(CODE[id][rd.id][kind].code);
    z.programs++;
    let fail = 0,
      mistaken = 0;
    for (const t of tests) {
      const names = Object.keys(T.facts);
      if (!names.every((k) => k in t.x) || !Object.keys(T.results).every((k) => k in t.expect)) {
        z.unusable++;
        continue;
      }
      z.tests++;
      let got;
      try {
        got = p.run(t.x);
      } catch {
        got = {};
      }
      if (!same(t.expect, got)) fail++;
      const x = play(rd, { facts: t.x });
      if (!Object.values(t.x).includes(0) && !same(x.then, t.expect)) mistaken++;
    }
    if (wrong(id, T, rd, p) === 'yes') {
      z.wrong++;
      if (!fail) z.ownTestsAllPass++;
      if (mistaken) z.ownTestsExpectTheMistake++;
      z.testsExpectingTheMistake += mistaken;
      const h = hunt(T, rd, p.run, p.numbers);
      if (h.differ && !h.zero) z.appFindsIt++;
      if (!fail) quiet.push(`${id}/${rd.id}`);
    } else {
      z.right++;
      if (fail) z.rightButOwnTestFails++;
    }
  }
}
console.log(JSON.stringify(z, null, 1), '\nwrong, but its own tests all pass:', quiet.join(' '));
