// Collects the functions Claude Sonnet wrote into src/samples-code.js, each with its source to show, and scores them with the app's own check.
// Refuses any function that reaches for something outside itself. Nothing in a function is edited.
// node dev/make-code.mjs <folder>
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { TABLES } from '../src/samples-data.js';
import { play, check, same } from '../src/core.js';
import { load } from '../src/run.js';
const dir = resolve(process.argv[2]),
  CODE = {},
  no =
    /\b(import|require|fetch|eval|Function|process|globalThis|window|document|setTimeout|Date|Math\.random|while|XMLHttpRequest|constructor|prototype|__proto__)\b/,
  bad = [];
const EXTRA = resolve('evidence/real-sample'),
  read = async (file, from = dir) => {
    const p = `${from}/${file}.mjs`;
    if (!existsSync(p)) return {};
    const src = readFileSync(p, 'utf8'),
      out = {},
      parts = src.split(/^export const /m).slice(1);
    for (const x of parts) {
      const id = x.match(/^\w+/)[0],
        code = 'const build = ' + x.slice(x.indexOf('=') + 1).trim();
      if (no.test(code.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, ''))) {
        bad.push(`${file}/${id}`);
        continue;
      }
      out[id] = { code, run: load(code).run };
    }
    return out;
  };
const score = {},
  failed = [],
  runAll = (T, f) => {
    const o = {};
    for (const s of T.situations)
      try {
        o[s.id] = f({ ...s.facts });
      } catch {
        /* no answer */
      }
    return o;
  };
const ROADS = ['first', 'second', 'settled'].flatMap((k) => [k, k + '+', k + '++', k + '+++']).concat('rule'),
  AFTER = existsSync(`${dir}/rule_after.json`) ? JSON.parse(readFileSync(`${dir}/rule_after.json`)) : {};
for (const kind of ROADS) {
  if (!existsSync(`${dir}/${kind}_exam.json`)) continue;
  const exam = JSON.parse(readFileSync(`${dir}/${kind}_exam.json`)),
    z = (score[kind] = { builds: 0, right: 0, wrong: 0, caught: 0, caughtByVisible: 0, falseAlarms: 0, passed: 0 });
  for (const n of [1, 2, 3, 4])
    for (const [id, w] of Object.entries(await read(`${kind}_${n}`))) {
      const T = TABLES[id].table,
        rd = T.readings[n - 1],
        e = exam[`${id}/${rd.id}`];
      if (!e) continue;
      ((CODE[id] ??= {})[rd.id] ??= {})[kind] = kind === 'rule' ? { ...w, after: AFTER[`${id}/${rd.id}`] } : w;
      const o = runAll(
          { situations: [...T.situations, ...e.filter((t) => t.facts).map((t) => ({ id: t.sid, facts: t.facts }))] },
          w.run,
        ),
        good = T.situations.every((s) => same(play(rd, s).then, o[s.id])),
        v = check(
          e.map((t, i) => ({ id: i, ...t })),
          o,
        );
      z.builds++;
      good ? z.right++ : z.wrong++;
      if (v.pass) z.passed++;
      if (!good && !v.pass) {
        z.caught++;
        if (v.failedOpen) z.caughtByVisible++;
      }
      if (good && !v.pass) z.falseAlarms++;
      if (!v.pass && kind === 'first') failed.push(`${id}/${rd.id}`);
      if (kind !== 'first' && !v.pass) console.log(kind, 'still fails', `${id}/${rd.id}`);
    }
}
const alone = (score.alone = { meanings: 0, right: 0 });
for (const [id, w] of Object.entries(await read('plain'))) {
  const T = TABLES[id].table,
    o = runAll(T, w.run);
  (CODE[id] ??= {}).plain = w;
  for (const rd of T.readings) {
    alone.meanings++;
    if (T.situations.every((s) => same(play(rd, s).then, o[s.id]))) alone.right++;
  }
}
// The one real ticket among the samples. Its programs are kept apart, so it never counts in the 75 meanings.
for (const [id, w] of Object.entries(await read('plain', EXTRA))) (CODE[id] ??= {}).plain = w;
for (const kind of ROADS)
  for (const n of [1, 2, 3, 4])
    for (const [id, w] of Object.entries(await read(`${kind}_${n}`, EXTRA)))
      ((CODE[id] ??= {})[TABLES[id].table.readings[n - 1].id] ??= {})[kind] =
        kind === 'rule'
          ? {
              ...w,
              after: JSON.parse(readFileSync(`${EXTRA}/rule_after.json`))[
                `${id}/${TABLES[id].table.readings[n - 1].id}`
              ],
            }
          : w;
const entry = (w) => `{ code: ${JSON.stringify(w.code)}${w.after ? `, after: '${w.after}'` : ''} }`;
writeFileSync(
  'src/samples-code.js',
  `// Real functions, written by Claude Sonnet 5.6 from this app's own briefs and saved unedited by dev/make-code.mjs. The app runs them when someone presses build.\nexport const CODE = {\n${Object.entries(
    CODE,
  )
    .map(
      ([id, set]) =>
        `  ${id}: {\n${Object.entries(set)
          .map(([k, v]) =>
            k === 'plain'
              ? `    plain: ${entry(v)},`
              : `    ${k}: {\n${Object.entries(v)
                  .map(([kind, w]) => `      ${/\+/.test(kind) ? `'${kind}'` : kind}: ${entry(w)},`)
                  .join('\n')}\n    },`,
          )
          .join('\n')}\n  },`,
    )
    .join('\n')}\n};\n`,
);
// The tests the same AI wrote for its own programs, as lists of values in the order of the ticket's facts and results.
const OWN = {};
for (const from of [dir, EXTRA])
  for (const [file, late] of [
    ['tests_', false],
    ['tests_first_', true],
  ])
    for (const n of [1, 2, 3, 4]) {
      const p = `${from}/${file}${n}.json`;
      if (existsSync(p))
        for (const [id, l] of Object.entries(JSON.parse(readFileSync(p)))) {
          const T = TABLES[id].table,
            rd = T.readings[n - 1].id,
            k = !late && CODE[id][rd].second ? 'second' : 'first';
          ((OWN[id] ??= {})[rd] ??= {})[k] = l.map((q) => [
            Object.keys(T.facts).map((f) => q.x[f]),
            Object.keys(T.results).map((f) => q.expect[f]),
          ]);
        }
    }
if (Object.keys(OWN).length)
  writeFileSync(
    'src/samples-tests.js',
    `// The tests Claude Sonnet 5.6 wrote for its own functions, saved unedited by dev/make-code.mjs. Each one is [inputs, expected results].\nexport const TESTS = {\n${Object.entries(
      OWN,
    )
      .map(([id, set]) => `  ${id}: ${JSON.stringify(set)},`)
      .join('\n')}\n};\n`,
  );
writeFileSync(`${dir}/score.json`, JSON.stringify(score, null, 1));
writeFileSync(`${dir}/failed.txt`, failed.join(','));
console.log(JSON.stringify(score), 'refused:', bad.join(' ') || 'none', '\nfailed first:', failed.join(' '));
