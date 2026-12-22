// Two hard tests of the check itself. No AI is involved, so anyone gets the same numbers. node dev/hard-tests.mjs
// 1. Cheats: programs that only memorise the answers they were shown, and guess everything else.
// Whether a program is really wrong is decided without the app: it is compared with the meaning in 3,000 random cases, drawn from a wider range than the app uses.
// 2. Planted mistakes: one small change in a program that does what was meant, such as < instead of <=, 24 instead of 25, or two results swapped.
import { parse } from 'acorn';
import { makeService } from '../src/service.js';
import * as samples from '../src/samples.js';
import { TABLES } from '../src/samples-data.js';
import { play, hunt, check } from '../src/core.js';
import { wrong } from './wrong.mjs';
import { load } from '../src/run.js';
const mem = () => {
  const m = new Map(),
    c = (x) => x && structuredClone(x);
  return {
    get: async (k) => c(m.get(k)),
    set: async (k, v) => void m.set(k, c(v)),
    del: async (k) => void m.delete(k),
    list: async (p) => [...m].filter(([k]) => k.startsWith(p)).map(([, v]) => c(v)),
  };
};
const N = () => ({ programs: 0, notWrong: 0, passVisible: 0, passSealed: 0, passSearch: 0, zeroOnly: 0 }),
  cheats = { copy: N(), 'other version': N() },
  planted = N(),
  slipped = [];
const judge = (z, id, T, rd, taps, code, label) => {
  let p;
  try {
    p = load(code);
  } catch {
    return;
  }
  if (wrong(id, T, rd, p) !== 'yes') {
    z.notWrong++;
    return;
  }
  const o = {};
  for (const s of T.situations)
    try {
      o[s.id] = p.run(s.facts);
    } catch {
      /* no answer */
    }
  z.programs++;
  const open = check(
      taps.filter((t) => !t.sealed),
      o,
    ).pass,
    all = check(taps, o).pass;
  if (open) z.passVisible++;
  if (!all) return;
  z.passSealed++;
  const h = hunt(T, rd, p.run, p.numbers);
  if (!h.differ) {
    z.passSearch++;
    slipped.push(label);
  } else if (h.zero) z.zeroOnly++;
};
// every single small change to a program, one at a time
const change = (code, T) => {
  const out = [],
    tree = parse(code, { ecmaVersion: 2024, sourceType: 'module' }),
    put = (n, s) => out.push(code.slice(0, n.start) + s + code.slice(n.end)),
    words = Object.fromEntries(
      Object.keys(T.results).map((k) => [
        k,
        [...new Set(T.readings.flatMap((r) => r.rules.map((x) => x.then[k])))].filter((v) => typeof v === 'string'),
      ]),
    ),
    all = [...new Set(Object.values(words).flat())];
  const swap = {
    '<': ['<=', '>'],
    '<=': ['<', '>='],
    '>': ['>=', '<'],
    '>=': ['>', '<='],
    '===': ['!=='],
    '!==': ['==='],
    '&&': ['||'],
    '||': ['&&'],
  };
  (function walk(n) {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(walk);
    if ((n.type === 'BinaryExpression' || n.type === 'LogicalExpression') && swap[n.operator])
      for (const op of swap[n.operator]) {
        const mid = code.slice(n.left.end, n.right.start);
        out.push(code.slice(0, n.left.end) + mid.replace(n.operator, op) + code.slice(n.right.start));
      }
    if (n.type === 'Literal' && typeof n.value === 'number') {
      put(n, String(n.value + 1));
      if (n.value > 0) put(n, String(n.value - 1));
      if (n.value > 1) put(n, String(n.value * 2));
    }
    if (n.type === 'Literal' && typeof n.value === 'boolean') put(n, String(!n.value));
    if (n.type === 'Literal' && all.includes(n.value))
      for (const w of Object.values(words)
        .find((l) => l.includes(n.value))
        .filter((w) => w !== n.value))
        put(n, JSON.stringify(w));
    if (n.type === 'UnaryExpression' && n.operator === '!') put(n, code.slice(n.argument.start, n.argument.end));
    if (n.type === 'ConditionalExpression') {
      put(n, `(${code.slice(n.consequent.start, n.consequent.end)})`);
      put(n, `(${code.slice(n.alternate.start, n.alternate.end)})`);
    }
    if (n.type === 'IfStatement' && !n.alternate) put(n, '');
    for (const [k, v] of Object.entries(n)) if (k !== 'start' && k !== 'end' && v && typeof v === 'object') walk(v);
  })(tree.body);
  return [...new Set(out)];
};
let right = 0;
for (const [id, { table: T }] of Object.entries(TABLES))
  if (T.can_play && !T.real)
    for (const rd of T.readings) {
      const s = makeService({ store: mem(), jira: {}, now: () => new Date(), me: { id: 'you', name: 'You' }, samples });
      await s.loadSamples();
      let v = await s.open({ id });
      if (v.taps.length) v = await s.restart({ id, rev: v.rev });
      for (let k = 0; k < 9 && ['tap', 'seal'].includes(v.stage); k++)
        v = await s[v.stage]({
          id,
          rev: v.rev,
          sid: v.q.sid,
          way: play(
            rd,
            T.situations.find((x) => x.id === v.q.sid),
          ).key,
        });
      const taps = v.taps,
        seen = taps.filter((t) => !t.sealed),
        keys = Object.keys(T.facts),
        when = (t) => keys.map((k) => `x.${k} === ${JSON.stringify(t.facts[k])}`).join(' && '),
        known = seen.map((t) => `if (${when(t)}) return ${JSON.stringify(t.then)};`).join(' ');
      if (!seen.length) continue;
      judge(
        cheats.copy,
        id,
        T,
        rd,
        taps,
        `const build = (x) => { ${known} return ${JSON.stringify(seen.at(-1).then)}; };`,
        `${id}/${rd.id} copy`,
      );
      for (const other of T.readings)
        if (other.id !== rd.id)
          judge(
            cheats['other version'],
            id,
            T,
            rd,
            taps,
            `const build = (x) => { ${known} ${other.rules
              .map(
                (r) =>
                  `${r.if.length ? `if (${r.if.map(([k, op, val]) => `x.${k} ${op === '=' ? '===' : op === '!=' ? '!==' : op} ${JSON.stringify(val)}`).join(' && ')}) ` : ''}return {${Object.entries(
                    r.then,
                  )
                    .map(([k, val]) => `${k}: ${/^\{\w+\}$/.test(val) ? `x.${val.slice(1, -1)}` : JSON.stringify(val)}`)
                    .join(', ')}};`,
              )
              .join(' ')} };`,
            `${id}/${rd.id} other ${other.id}`,
          );
      // the last saved program for this meaning, if it does what was meant everywhere
      const set = samples.builds[id][rd.id],
        good = Object.values(set)
          .reverse()
          .find((w) => {
            return wrong(id, T, rd, load(w.code)) === 'no';
          });
      if (!good) continue;
      right++;
      for (const m of change(good.code, T))
        judge(planted, id, T, rd, taps, m, `${id}/${rd.id} planted: ${m.replace(/\s+/g, ' ').slice(0, 200)}`);
    }
const say = (n, z) =>
  console.log(
    `${n}: ${z.programs} wrong programs (${z.notWrong} more turned out to do what was meant, or to differ only with a zero). Passed the visible answers ${z.passVisible}, also the sealed one ${z.passSealed}, also the search ${z.passSearch}, and ${z.zeroOnly} more only got the small note about zeros`,
  );
say('Cheats that repeat the last answer', cheats.copy);
say('Cheats that hide another version', cheats['other version']);
console.log(`Planted mistakes, in ${right} correct programs`);
say('Planted mistakes', planted);
console.log([...new Set(slipped)].slice(0, 12).join('\n'));
