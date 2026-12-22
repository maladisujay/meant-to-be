import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { load, Refused } from './run.js';
import { TABLES } from './samples-data.js';
import { CODE } from './samples-code.js';
const one = (src, x = {}) => load(src).run(x);
test('every program Claude wrote gives the same results here as in ordinary JavaScript', async () => {
  let programs = 0,
    cases = 0;
  for (const f of readdirSync(new URL('../evidence/code/', import.meta.url)).filter((x) => x.endsWith('.mjs'))) {
    const mod = await import('../evidence/code/' + f),
      src = (await import('node:fs')).readFileSync(new URL('../evidence/code/' + f, import.meta.url), 'utf8');
    for (const part of src.split(/^export const /m).slice(1)) {
      const id = part.match(/^\w+/)[0],
        p = load('export const ' + part);
      programs++;
      for (const s of TABLES[id].table.situations) {
        cases++;
        assert.deepEqual(p.run(s.facts), mod[id]({ ...s.facts }), `${f} ${id} ${s.id}`);
      }
    }
  }
  assert.ok(programs > 120 && cases > 700, `${programs} ${cases}`);
  console.log('compared', programs, 'programs in', cases, 'cases');
});
test('the ways people and AIs write a small function all work', () => {
  assert.deepEqual(one('const build = (x) => ({ a: x.n > 2 })', { n: 3 }), { a: true });
  assert.deepEqual(one('export default function (x) { return { a: x.n * 2 }; }', { n: 3 }), { a: 6 });
  assert.deepEqual(one('(x) => ({ a: 1 })'), { a: 1 });
  assert.deepEqual(
    one('function build({ n, m = 5 }) { let t = 0; for (let i = 0; i < n; i++) t += m; return { t }; }', { n: 3 }),
    { t: 15 },
  );
  assert.deepEqual(
    one(
      'Here it is:\n```js\nconst LIMIT = 48;\nconst late = (h) => h < LIMIT;\nexport const build = (x) => { if (late(x.h)) { return { refund: "none" }; } else return { refund: "all" }; };\n```\nDone.',
      { h: 47 },
    ),
    { refund: 'none' },
  );
  assert.deepEqual(
    one(
      'function build(x) { switch (x.k) { case "a": return { r: 1 }; case "b": { return { r: 2 }; } default: return { r: 3 }; } }',
      { k: 'b' },
    ),
    { r: 2 },
  );
  assert.deepEqual(
    one(
      'const build = (x) => { const m = { gold: 10, ...{ basic: 0 } }; return { off: m[x.t] ?? 5, has: ["gold"].includes(x.t), s: `${x.t}!`, q: x.z?.y ?? "none" }; }',
      { t: 'gold' },
    ),
    { off: 10, has: true, s: 'gold!', q: 'none' },
  );
});
test('code can’t reach anything outside itself, whatever it tries', () => {
  for (const bad of [
    'process.exit()',
    'fetch("https://example.com")',
    'globalThis.x = 1',
    'require("fs")',
    'eval("1")',
    'Date.now()',
    'Math.random()',
    'x.constructor.constructor("return process")()',
    '"".constructor',
    '[].map.constructor("return 1")()',
    '({}).__proto__.y = 1',
    'x["__pro" + "to__"].y = 1',
    '(() => {}).constructor("return this")()',
    'new Function("return 1")()',
    'this.x',
    'import("fs")',
    'Number.constructor("return 1")()',
    'Object.assign({}, x)',
    'Object.getPrototypeOf(x)',
    'Math.abs = 1',
    'Object.keys = 1',
    '"a".repeat(1e9)',
    '/(a+)+$/.test("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!")',
    '"a".replace(/a/, "b")',
    '[{}].sort()',
    '[2, 1].sort(() => ({}))',
    '[2, 1].sort(5)',
    'Object.fromEntries([["__proto__", 1]])',
    'Object.fromEntries([1])',
    'Object.defineProperty(x, "a", {})',
    'Object.freeze.constructor',
    'new Set([1]).constructor',
    'new Map([[1, 1]]).forEach',
    'new Map([1])',
    'new Date()',
    'new Array(1e9)',
    'new x.n()',
    '"a".padStart(1e9)',
    '"a".replace("a", () => 1)',
    'Number.nothing',
    '[].splice(0)',
    'Array.from({ length: 1e9 })',
    '[...5]',
    'Math.max([1])',
    'String([1])',
    '({})[[1]]',
    '[[1]].join()',
    '[1].map(5)',
    '(5).toFixed(500)',
    '"a".at.call(1)',
  ])
    assert.throws(() => one(`const build = (x) => { const v = ${bad}; return { a: v }; }`, { n: 1 }), Refused, bad);
  for (const bad of [
    'import fs from "fs"; const build = (x) => ({ a: 1 })',
    'const build = async (x) => ({ a: 1 })',
    'class A {} const build = (x) => ({ a: 1 })',
    'const build = (x) => { while (true) {} }',
    'const f = (n) => f(n + 1); const build = (x) => ({ a: f(1) })',
    'const build = (x) => { let s = "a"; while (true) s += s; }',
    'const build = (x) => { const l = [1]; while (true) l.push(1); }',
    'const build = (x) => { let l = [1]; while (true) l = l.concat(l); }',
    'const build = (x) => { let l = [1]; while (true) l = [...l, ...l]; }',
    'const build = (x) => { let l = [1]; for (let i = 0; i < 40; i++) l = [l, l]; return { a: `${l}` }; }',
    'const build = (x) => { let l = [1]; for (let i = 0; i < 40; i++) l = [l, l]; return { a: l.join() }; }',
    '('.repeat(3900),
    'const build = (x) => ({ a: ' + '!'.repeat(3800) + 'x.n })'.replace('x.n', 'x.y.z'),
    'let x = ',
    '',
    'const a = 1;',
    'const build = (x) => 5',
    'const build = (x) => [1]',
    'x'.repeat(5000),
  ])
    assert.throws(() => one(bad), Refused, bad.slice(0, 60));
  assert.equal({}.y, undefined);
  assert.equal(typeof Math.abs, 'function');
});
test('ordinary JavaScript gives the same results here as in Node', () => {
  const real = (src, x) =>
      new Function('x', 'module', 'exports', `${src}; return build(x)`)(structuredClone(x), { exports: {} }, {}),
    n = { n: 72, t: '14:30', k: 'b', s: 'banana', yes: true };
  for (const src of [
    'const build = (x) => ({ r: Math.round((x.n + Number.EPSILON) * 100) / 100 })',
    'const build = (x) => ({ r: x.n < Number.MAX_SAFE_INTEGER && x.n < Number.POSITIVE_INFINITY })',
    'function build(x) { const [h, m] = x.t.split(":").map(Number); return { r: h * 60 + m }; }',
    'function build(x) { let s = 0; [1, 2, 3].forEach((v) => { s += v; }); return { r: s }; }',
    'function build(x) { if (x.yes) { var r = "all"; } return { r }; }',
    'const T = Object.freeze({ a: 1, b: 2 }); function build(x) { return { r: T[x.k] }; }\nmodule.exports = { build };',
    'function build(x) { return { r: String(x.n).padStart(5, "0") + x.s.replace("a", "o") + x.s.substring(1, 3) }; }',
    'function build(x) { return { r: [3, 1, 2, 10].sort((a, b) => a - b).join() + [3, 1, 10].sort().join() }; }',
    'function build(x) { const f = (...a) => a.length, { n, ...o } = x, [q, ...w] = [1, 2, 3]; return { r: f(1, 2, 3) + Object.keys(o).length + w.length }; }',
    'function build(x) { const fs = []; for (let i = 0; i < 3; i++) fs.push(() => i); return { r: fs.map((f) => f()).join() }; }',
    'function build(x) { const s = new Set(["a", "b"]), m = new Map([["b", 7]]); return { r: s.has(x.k), m: m.get(x.k), z: s.size }; }',
    'function build(x) { let n = 0; for (const k in { a: 1, b: 2 }) n++; do { n++; } while (n < 5); return { r: n, m: Math.max(...[1, 5, 3]), h: [1.5, 2.5].map(Math.round).join() }; }',
    'function build(x) { let i = 0; for (var j = 0; j < 3; j++) i += j; return { r: i + j }; }',
  ])
    assert.deepEqual(load(src).run(n), real(src, n), src);
});
test('code that is slow on purpose is stopped quickly', () => {
  for (const bad of [
    'const o = {}; for (let i = 0; i < 900; i++) o["k" + i] = i; for (let i = 0; i < 700; i++) { const p = { ...o }; }',
    'const a = "a".repeat(3999); let n = 0; for (let i = 0; i < 3000; i++) n += a.indexOf("a".repeat(1999) + "b");',
    'const a = "a".repeat(3999); for (let i = 0; i < 6000; i++) a.split("");',
    'const l = Array.isArray([]) ? [..."x".repeat(999)] : []; for (let i = 0; i < 6000; i++) l.slice(0);',
  ]) {
    const from = performance.now();
    assert.throws(() => one(`const build = (x) => { ${bad} return { r: 1 }; }`), Refused, bad);
    assert.ok(performance.now() - from < 500, bad);
  }
});
test('the numbers in the code are found, so the cases around them can be tried', () => {
  assert.deepEqual(
    load('const build = (x) => ({ a: x.h >= 24 && x.p > 0 })').numbers.sort((a, b) => a - b),
    [0, 24],
  );
});
test('the code starts from nothing for every case, so it can’t remember', () => {
  const p = load('let n = 0; const build = (x) => { n++; return { n }; };');
  assert.deepEqual([p.run({}), p.run({}), p.run({})], [{ n: 1 }, { n: 1 }, { n: 1 }]);
});
test('with only yes and no to choose from, every case there can be is tried', async () => {
  const { hunt } = await import('./core.js'),
    T = {
      facts: { a: 'a', b: 'b' },
      situations: [
        { id: 's1', facts: { a: true, b: true } },
        { id: 's2', facts: { a: false, b: true } },
      ],
    },
    rd = {
      rules: [
        { if: [['a', '=', true]], then: { r: 1 }, say: 'one', means: 'x' },
        { if: [], then: { r: 2 }, say: 'two', means: 'x' },
      ],
    };
  const h = hunt(T, rd, (x) => ({ r: x.a || !x.b ? 1 : 2 }));
  assert.deepEqual([h.tried, h.every, h.differ, h.found.facts], [4, true, 1, { a: false, b: false }]);
});
