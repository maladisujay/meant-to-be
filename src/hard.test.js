// Every fault anyone found by trying to break the app, so none of them can come back. Then thousands of made-up rules and programs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { makeService } from './service.js';
import { Oops } from './oops.js';
import * as samples from './samples.js';
import { TABLES } from './samples-data.js';
import { play, hunt, check, shape, edges, same, showNumbers, NUMBER } from './core.js';
import { load, Refused } from './run.js';
import { asTests } from './tests.js';
const memory = (slow = 0) => {
  const m = new Map(),
    copy = (x) => (x === undefined ? undefined : structuredClone(x)),
    nap = () => new Promise((r) => setTimeout(r, slow));
  return {
    get: async (k) => copy(m.get(k)),
    set: async (k, v) => {
      if (slow) await nap();
      m.set(k, copy(v));
    },
    del: async (k) => void m.delete(k),
    list: async (p) => [...m].filter(([k]) => k.startsWith(p)).map(([, v]) => copy(v)),
    claim: async (k) => (m.has(k) ? false : (m.set(k, 1), true)),
  };
};
const ann = { id: 'u1', name: 'Ann' },
  bo = { id: 'u2', name: 'Bo' },
  jira = (id) => ({
    issue: async () => ({ text: TABLES[id].text, author: ann, people: [ann, bo] }),
    visible: async (k) => new Set(k),
  }),
  make = (over = {}) =>
    makeService({
      store: memory(),
      jira: jira('booking'),
      now: () => new Date('2026-12-22T09:00:00Z'),
      me: ann,
      samples,
      ...over,
    });
const answer = async (s, v, id, reading) => {
  const T = TABLES[id].table,
    rd = T.readings.find((r) => r.id === reading);
  for (let k = 0; k < 12 && ['tap', 'seal'].includes(v.stage); k++)
    v = await s[v.stage]({ id: v.id, rev: v.rev, sid: v.q.sid, way: play(rd, { facts: v.q.facts }).key });
  return v;
};
const sample = async (s, id, reading) => {
  await s.loadSamples();
  let v = await s.open({ id });
  if (v.taps.length) v = await s.restart({ id, rev: v.rev });
  return answer(s, v, id, reading);
};
const ticket = async (s, id, reading, table = TABLES[id].table) => {
  await s.fromIssue({ key: 'GYM-1' });
  const r = await s.agentSave({ key: 'GYM-1', versions: JSON.stringify(table) });
  assert.equal(r.saved, true, JSON.stringify(r));
  return answer(s, await s.open({ id: 'GYM-1' }), id, reading);
};

test('“This case can never come up” ends the questions quickly, and the app never says it always did the same', async () => {
  for (const [id, rd] of [
    ['expenses', 'B'],
    ['expenses', 'D'],
    ['review', 'C'],
    ['invoice', 'C'],
  ]) {
    const s = make();
    let v = await sample(s, id, rd),
      n = 0;
    v = await s.sampleBuild({ id, rev: v.rev });
    if (v.stage === 'failed') {
      v = v.taps.some((p) => p.sealed) ? await s.unseal({ id, rev: v.rev }) : v;
      v = await answer(s, v, id, rd);
      v = await s.sampleBuild({ id, rev: v.rev });
    }
    while (v.builds.at(-1).hunt?.found && !v.builds.at(-1).hunt.zero && n < 40) {
      v = await s.found({ id, rev: v.rev, pick: 'never' });
      n++;
    }
    assert.ok(n <= 5, `${id} ${rd}: ${n}`);
    if (n) {
      assert.ok(v.builds.at(-1).hunt.skipped > 0);
      v = await s.lookAgain({ id, rev: v.rev });
      assert.ok(v.builds.at(-1).hunt.found);
    }
  }
});
test('changing a number keeps the version people chose, in every sample', async () => {
  let changes = 0;
  for (const [id, { table: T }] of Object.entries(TABLES))
    if (T.can_play)
      for (const rd of T.readings)
        for (const to of [12, 36, 72]) {
          const s = make();
          let v = await sample(s, id, rd.id);
          const g = v.rule?.numbers[0];
          if (!g || g.now === to) continue;
          const lines = v.rule.lines.map((l) => l.replace(NUMBER, (n) => (n === String(g.now) ? String(to) : n)));
          v = await s.number({ id, rev: v.rev, from: g.from, to });
          while (v.change)
            v = await s.reply({
              id,
              rev: v.rev,
              yes: true,
              as: v.change.asks.find((p) => !v.change.said.includes(p.id)).id,
            });
          changes++;
          assert.ok(!['tap', 'versions'].includes(v.stage), `${id}/${rd.id} ${v.stage}`);
          assert.deepEqual(v.rule.lines, lines, `${id}/${rd.id} ${g.now} to ${to}`);
        }
  assert.ok(changes > 60, String(changes));
});
test('two people who press at the same instant can’t overwrite each other', async () => {
  const store = memory(5),
    s = make({ store }),
    s2 = make({ store, me: bo });
  let v = await ticket(s, 'booking', 'C');
  const T = TABLES.booking.table,
    rd = T.readings.find((r) => r.id === 'C');
  const all = await Promise.allSettled([
    s.number({ id: v.id, rev: v.rev, from: 48, to: 40 }),
    s2.settle({ id: v.id, rev: v.rev }),
    s2.agentHandIn({
      key: 'GYM-1',
      version: v.version,
      outcomes: Object.fromEntries(T.situations.map((x) => [x.id, play(rd, x).then])),
    }),
  ]);
  const won = all.filter((r) => r.status === 'fulfilled' && r.value.received !== false);
  assert.equal(won.length, 1);
  assert.equal((await s.open({ id: v.id })).rev, v.rev + 1);
  for (const r of all) if (r.status === 'rejected') assert.match(r.reason.message, /Someone else just changed this/);
});
test('versions with odd descriptions or empty entries are refused with something to fix, never a crash', async () => {
  const T = TABLES.booking.table,
    c = () => structuredClone(T),
    bad = [
      (t) => {
        t.facts.hours_before = { meaning: 'hours' };
      },
      (t) => {
        t.readings[0].rules[0] = null;
      },
      (t) => {
        t.readings[1] = null;
      },
      (t) => {
        t.situations[0] = null;
      },
      (t) => {
        t.facts = { 'a b': 'x' };
      },
      (t) => {
        t.results.cancelled = '';
      },
      (t) => {
        t.readings = 'x';
      },
      (t) => {
        t.facts.__proto__x = 5;
      },
    ];
  for (const f of bad) {
    const s = make(),
      t = c();
    f(t);
    await s.fromIssue({ key: 'GYM-1' });
    const r = await s.agentSave({ key: 'GYM-1', versions: JSON.stringify(t) });
    assert.equal(r.saved, false);
    assert.ok(r.fix.length);
  }
  for (const x of [null, 5, 'x', [], {}, { can_play: false }]) assert.ok(shape(x).length);
});
test('extra fields from an AI are left out, and huge ones don’t fill the storage', async () => {
  const s = make(),
    v = await ticket(s, 'booking', 'C', { ...structuredClone(TABLES.booking.table), notes: 'x'.repeat(300000) });
  assert.ok(JSON.stringify(v).length < 60000);
});
test('accepting a result works when the code returns more than it was asked for', async () => {
  const s = make();
  let v = await sample(s, 'booking', 'C');
  v = await s.handIn({
    id: v.id,
    rev: v.rev,
    version: v.version,
    outcomes:
      'const build = (x) => { const late = x.hours_before < 24; return { cancelled: true, refund: x.paid > 0 && late ? "none" : "all", late }; };',
    by: 'x',
  });
  const row = v.builds.at(-1).verdict.rows.find((r) => r.ok === false);
  assert.deepEqual(Object.keys(row.got).sort(), ['cancelled', 'refund']);
  v = await s.fine({ id: v.id, rev: v.rev, tap: row.tap });
  let n = 0;
  while (v.builds.at(-1).hunt?.found && !v.builds.at(-1).hunt.zero && n < 9) {
    const at = JSON.stringify(v.builds.at(-1).hunt.found.facts);
    v = await s.found({ id: v.id, rev: v.rev, pick: 'code' });
    n++;
    assert.notEqual(JSON.stringify(v.builds.at(-1).hunt?.found?.facts), at);
  }
  assert.equal(v.stage, 'passed');
});
test('a rule someone confirmed loses that name when a number in it changes', async () => {
  const s = make();
  let v = await sample(s, 'booking', 'C');
  v = await s.ruleRight({ id: v.id, rev: v.rev, as: 'sample-grace' });
  assert.match(v.brief, /The rule, confirmed by Grace/);
  v = await s.number({ id: v.id, rev: v.rev, from: 48, to: 40, as: 'sample-omar' });
  while (v.change)
    v = await s.reply({
      id: v.id,
      rev: v.rev,
      yes: true,
      as: v.change.asks.find((p) => !v.change.said.includes(p.id)).id,
    });
  assert.equal(v.ruleOk, null);
  assert.doesNotMatch(v.brief, /confirmed by/);
  assert.match(v.brief, /40/);
});
test('starting the samples again forgets who took a brief', async () => {
  const s = make();
  let v = await sample(s, 'booking', 'C');
  await s.took({ id: v.id });
  v = await sample(s, 'booking', 'C');
  v = await s.settle({ id: v.id, rev: v.rev });
  assert.deepEqual(v.outdated, []);
});
test('work nobody can check by program never counts as passed', async () => {
  assert.equal(check([{ id: 'a', sid: 's1', then: null }], { s1: { r: 1 } }).pass, false);
  assert.equal(check([], {}).pass, false);
  const s = make();
  let v = await (async () => {
    await s.loadSamples();
    return s.open({ id: 'booking' });
  })();
  while (['tap', 'seal'].includes(v.stage))
    v = await s.words({ id: v.id, rev: v.rev, sid: v.q.sid, words: 'Something else entirely' });
  v = await s.handIn({ id: v.id, rev: v.rev, version: v.version, outcomes: '{"s1":{"cancelled":"banana"}}', by: 'x' });
  assert.equal(v.stage, 'failed');
  assert.equal(v.builds.at(-1).verdict.nothing, true);
});
test('code that is slow in every case is still answered in time', async () => {
  const s = make({ jira: jira('expenses') }),
    v = await ticket(s, 'expenses', 'B'),
    from = performance.now();
  await s.agentHandIn({
    key: 'GYM-1',
    version: v.version,
    code: `const build = (x) => { const l = [${Array.from({ length: 300 }, (_, i) => i * 7)}]; let n = 0; for (let i = 0; i < 1500; i++) n += l[i % 300]; ${samples.builds.expenses.B.first.code.replace('const build = (x) => {', '')}`,
  });
  assert.ok(performance.now() - from < 8000);
});

test('the AI’s own tests are shown to people when they expect the mistake, and never told to the AI', async () => {
  const s = make();
  let v = await ticket(s, 'booking', 'C');
  const code =
      'const build = (x) => ({ cancelled: true, refund: x.hours_before >= 24 || x.paid === 0 ? "all" : "none" })',
    names = Object.keys(TABLES.booking.table.facts),
    x = (h) => ({
      ...Object.fromEntries(names.map((k) => [k, TABLES.booking.table.situations[0].facts[k]])),
      hours_before: h,
      paid: 80,
    }),
    tests = JSON.stringify([
      { x: x(30), expect: { cancelled: true, refund: 'all' } },
      { x: x(5), expect: { cancelled: true, refund: 'none' } },
    ]);
  const r = await s.agentHandIn({ key: 'GYM-1', version: v.version, code, tests });
  assert.equal(r.received, true);
  assert.doesNotMatch(JSON.stringify(r), /"own"|against|expects/);
  v = await s.open({ id: 'GYM-1' });
  const o = v.builds.at(-1).own;
  assert.deepEqual([o.total, o.passed, o.against], [2, 2, 1]);
  assert.match(o.example.text, /30/);
  assert.notEqual(o.example.says, o.example.meant);
  for (const junk of ['not json', '[1,null,{"x":5}]', '{}', '[{"x":{},"expect":{}}]', 7]) {
    const w = await s.agentHandIn({ key: 'GYM-1', version: v.version, code, tests: junk });
    assert.equal(w.received, true, String(junk));
    assert.equal((await s.open({ id: 'GYM-1' })).builds.at(-1).own, null);
  }
});
test('the tests people take home pass for the right program and fail for the wrong one, in JavaScript and Python', () => {
  const T = TABLES.booking.table,
    rd = T.readings.find((r) => r.id === 'C'),
    dir = mkdtempSync(join(tmpdir(), 'keep-')),
    answers = T.situations.slice(0, 2).map((x) => ({
      text: x.text + ' "quoted"\n# x',
      facts: x.facts,
      then: play(rd, x).then,
      say: play(rd, x).say,
      by: ann,
    })),
    env = { ...process.env };
  delete env.NODE_TEST_CONTEXT; // it runs a test inside a test
  try {
    writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
    for (const [limit, ok] of [
      [48, true],
      [47, false],
    ]) {
      writeFileSync(
        join(dir, 'build.js'),
        `export const build = (x) => ({ cancelled: true, refund: x.hours_before >= ${limit} || x.paid === 0 ? 'all' : 'none' });`,
      );
      writeFileSync(
        join(dir, 'a.test.js'),
        asTests({ key: 'GYM-1', text: 'Let guests\ncancel', answers, edges: edges(T, rd) }, 'js'),
      );
      const js = spawnSync(process.execPath, ['--test', 'a.test.js'], { cwd: dir, env });
      assert.equal(js.status === 0, ok, String(js.stdout));
      writeFileSync(
        join(dir, 'build.py'),
        `def build(x):\n    return {"cancelled": True, "refund": "all" if x["hours_before"] >= ${limit} or x["paid"] == 0 else "none"}\n`,
      );
      writeFileSync(
        join(dir, 'a_test.py'),
        asTests({ key: 'GYM-1', text: 'Let guests\ncancel', answers, edges: edges(T, rd) }, 'py') +
          '\nfor k, f in list(globals().items()):\n    if k.startswith("test_"): f()\n',
      );
      const py = spawnSync('python3', ['-B', 'a_test.py'], { cwd: dir });
      if (!py.error) assert.equal(py.status === 0, ok, String(py.stderr));
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ---- Made-up rules and programs. The seed is printed when something fails, so it can be tried again.
const dice = (seed) => {
  const r = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  return { r, of: (l) => l[Math.floor(r() * l.length)], to: (n) => Math.floor(r() * n) };
};
const madeUp = (d) => {
  const facts = { n: 'a number', m: 'a count', b: 'true or false', w: 'a kind' },
    value = {
      n: () => d.to(100) + 1,
      m: () => d.to(9) + 1,
      b: () => d.r() < 0.5,
      w: () => d.of(['red', 'blue', 'green']),
    },
    cond = () => {
      const k = d.of(Object.keys(facts));
      return [k, ['n', 'm'].includes(k) ? d.of(['<', '<=', '>', '>=', '=']) : d.of(['=', '!=']), value[k]()];
    },
    rule = (last) => ({
      if: last ? [] : Array.from({ length: 1 + d.to(2) }, cond),
      then: { r: d.of(['a', 'b', 'c']), z: d.r() < 0.5 },
      say: 's',
      means: 'm',
    });
  const T = {
    facts,
    results: { r: 'r', z: 'z' },
    situations: Array.from({ length: 4 }, (_, i) => ({
      id: `s${i + 1}`,
      text: 't',
      facts: Object.fromEntries(Object.keys(facts).map((k) => [k, value[k]()])),
    })),
  };
  return { T, rd: { id: 'A', rules: [...Array.from({ length: 1 + d.to(3) }, () => rule(false)), rule(true)] } };
};
const asCode = (rd) =>
  `const build = (x) => { ${rd.rules.map((r) => `${r.if.length ? `if (${r.if.map(([k, op, v]) => `x.${k} ${op === '=' ? '===' : op === '!=' ? '!==' : op} ${JSON.stringify(v)}`).join(' && ')}) ` : ''}return ${JSON.stringify(r.then)};`).join(' ')} };`;
test('a program that follows the rule never raises a question, in 1,000 made-up rules', () => {
  for (let seed = 1; seed <= 1000; seed++) {
    const { T, rd } = madeUp(dice(seed)),
      p = load(asCode(rd)),
      h = hunt(T, rd, p.run, p.numbers);
    assert.equal(h.differ, 0, `seed ${seed}`);
    assert.ok(h.tried > 0 && h.tried <= 1500);
  }
});
test('a limit that is off by one is always found where it changes a result people could see', () => {
  let planted = 0;
  for (let seed = 1; seed <= 1000; seed++) {
    const d = dice(seed),
      { T, rd } = madeUp(d),
      wrong = structuredClone(rd),
      all = wrong.rules.flatMap((r) => r.if).filter((c) => typeof c[2] === 'number' && c[2] > 1);
    if (!all.length) continue;
    const c = d.of(all),
      was = c[2];
    c[2] += 1;
    const p = load(asCode(wrong));
    // does it matter in a case next to one people know, with only that number changed?
    const matters = T.situations.some((s) =>
      [was - 1, was, was + 1, was + 2].some((n) => {
        const f = { ...s.facts, [c[0]]: n };
        return !same(play(rd, { facts: f }).then, p.run(f));
      }),
    );
    if (!matters) continue;
    planted++;
    const h = hunt(T, rd, p.run, p.numbers);
    assert.ok(h.differ > 0 && h.found, `seed ${seed}`);
    assert.notDeepEqual(h.found.then, h.found.got);
  }
  assert.ok(planted > 300, String(planted));
});
test('5,000 scrambled programs are run or refused, and never crash the app', () => {
  const parts = [
    'x',
    '.',
    '(',
    ')',
    '{',
    '}',
    '[',
    ']',
    '=>',
    'const',
    'let',
    'a',
    'build',
    '=',
    '==',
    ';',
    ',',
    '1',
    '"s"',
    'return',
    'if',
    'else',
    'for',
    'of',
    'while',
    '+',
    '-',
    '?',
    ':',
    '!',
    '...',
    'function',
    '=> ({ r: 1 })',
    'const build = (x) =>',
    'x.n',
    '`${x}`',
    'new',
    'Set',
    'Math',
    'Object',
    '__proto__',
    'constructor',
    'null',
    'typeof',
    'in',
  ];
  let ran = 0;
  for (let seed = 1; seed <= 5000; seed++) {
    const d = dice(seed),
      src =
        d.r() < 0.5
          ? Array.from({ length: 1 + d.to(14) }, () => d.of(parts)).join(' ')
          : `const build = (x) => { ${Array.from({ length: 1 + d.to(9) }, () => d.of(parts)).join(' ')}; return { r: 1 }; }`;
    try {
      load(src).run({ n: 1 });
      ran++;
    } catch (e) {
      assert.ok(e instanceof Refused, `seed ${seed}: ${src} -> ${e.stack}`);
    }
  }
  assert.ok(ran > 20, String(ran));
  assert.equal({}.polluted, undefined);
});
test('3,000 random presses never crash, never show an old build as current and never break the record', async () => {
  const ids = Object.keys(TABLES).filter((k) => TABLES[k].table.can_play);
  for (let game = 1; game <= 60; game++) {
    const d = dice(game * 7919),
      s = make(),
      id = d.of(ids);
    await s.loadSamples();
    let v = await s.open({ id });
    for (let k = 0; k < 50; k++) {
      const b = v.builds?.at(-1),
        who = d.of(v.people).id,
        go = d.of([
          () => v.q && s[v.stage]({ id, rev: v.rev, sid: v.q.sid, way: d.of(v.q.ways).key, as: who }),
          () => v.q && s[v.stage]({ id, rev: v.rev, sid: v.q.sid, way: d.of(v.q.ways).key, as: who }),
          () => v.hasSamples && s.sampleBuild({ id, rev: v.rev }),
          () => b?.hunt?.found && s.found({ id, rev: v.rev, pick: d.of(['mine', 'code', 'never']) }),
          () =>
            v.rule?.numbers[0] &&
            s.number({ id, rev: v.rev, from: v.rule.numbers[0].from, to: d.of([12, 36, 40]), as: who }),
          () => v.change && s.reply({ id, rev: v.rev, yes: d.r() < 0.7, as: d.of(v.change.asks).id }),
          () => s.settle({ id, rev: v.rev }),
          () => s.ruleRight({ id, rev: v.rev, as: who }),
          () => s.unseal({ id, rev: v.rev }),
          () => s.lookAgain({ id, rev: v.rev }),
          () => d.r() < 0.1 && v.q && s.words({ id, rev: v.rev, sid: v.q.sid, words: 'other' }),
          () => d.r() < 0.05 && s.restart({ id, rev: v.rev }),
          () => s.handIn({ id, rev: v.rev, version: v.version, outcomes: 'const build = (x) => ({})', by: 'x' }),
        ])();
      try {
        const w = await go;
        if (w) v = w;
      } catch (e) {
        assert.ok(e instanceof Oops, `game ${game}, press ${k}: ${e.stack}`);
      }
      if (['passed', 'failed'].includes(v.stage)) assert.equal(v.builds.at(-1).stale, false);
      if (v.stage === 'passed')
        assert.ok(
          v.builds.at(-1).verdict.rows.some((r) => r.ok) && v.builds.at(-1).verdict.rows.every((r) => r.ok !== false),
        );
      assert.ok(JSON.stringify(v).length < 200000);
    }
  }
});

test('a number an AI hides behind “high engagement” is shown, can be confirmed and can be changed', async () => {
  const table = {
      can_play: true,
      actor: 'Sales manager',
      action: 'Score lead',
      facts: { score: 'activity level from 0 to 100', budget: 'whether the lead has confirmed the budget' },
      results: { priority: 'how urgent the lead is' },
      situations: [
        { id: 's1', text: 'Anya has a score of 90 and no budget yet.', facts: { score: 90, budget: false } },
        { id: 's2', text: 'Liam has a score of 15 and a budget.', facts: { score: 15, budget: true } },
        { id: 's3', text: 'Maya has a score of 85 and a budget.', facts: { score: 85, budget: true } },
        { id: 's4', text: 'Sam has a score of 65 and no budget.', facts: { score: 65, budget: false } },
      ],
      lines: [],
      readings: [
        {
          id: 'A',
          name: 'Strict',
          rules: [
            {
              if: [
                ['score', '>=', 70],
                ['budget', '=', true],
              ],
              then: { priority: 'high' },
              say: 'High. Call now.',
              means: 'High engagement with a budget is high priority.',
            },
            { if: [], then: { priority: 'low' }, say: 'Low.', means: 'Everything else is low priority.' },
          ],
        },
        {
          id: 'B',
          name: 'Engagement first',
          rules: [
            {
              if: [['score', '>', 60]],
              then: { priority: 'high' },
              say: 'High. Call now.',
              means: 'More than sixty is high priority',
            },
            { if: [], then: { priority: 'low' }, say: 'Low.', means: 'Everything else is low priority.' },
          ],
        },
      ],
    },
    s = make({
      jira: {
        issue: async () => ({ text: 'Use AI to score our leads.', author: ann, people: [ann] }),
        visible: async (k) => new Set(k),
      },
    });
  await s.fromIssue({ key: 'GYM-1' });
  assert.equal((await s.agentSave({ key: 'GYM-1', versions: table })).saved, true);
  let v = await s.open({ id: 'GYM-1' });
  for (let k = 0; k < 9 && ['tap', 'seal'].includes(v.stage); k++)
    v = await s[v.stage]({
      id: v.id,
      rev: v.rev,
      sid: v.q.sid,
      way: play(
        table.readings[0],
        table.situations.find((x) => x.id === v.q.sid),
      ).key,
    });
  assert.equal(v.rule.lines[0], 'High engagement with a budget is high priority (activity level: 70 or more).');
  assert.deepEqual(
    v.rule.numbers.map((n) => [n.now, n.set]),
    [[70, false]],
  );
  v = await s.settle({ id: v.id, rev: v.rev });
  assert.match(v.brief, /70/);
});
test('showing the numbers never changes what a version does, on 111 versions of real tickets', () => {
  const real = JSON.parse(readFileSync(new URL('../evidence/real-tickets/tickets.json', import.meta.url)));
  let n = 0;
  for (const { table } of Object.values(real)) {
    const after = showNumbers(structuredClone(table));
    for (const [i, r] of after.readings.entries()) {
      n++;
      for (const x of table.situations) assert.deepEqual(play(r, x).then, play(table.readings[i], x).then);
      const shown = r.rules.map((x) => x.means).join(' ');
      for (const c of r.rules.flatMap((x) => x.if))
        if (typeof c[2] === 'number' && c[2] >= 2) assert.ok((shown.match(NUMBER) || []).includes(String(c[2])), shown);
    }
  }
  assert.equal(n, 111);
});

test('an AI hears the same words whether or not the app found something, so it can’t feel its way to the answer', async () => {
  const say = [];
  for (const limit of [24, 48]) {
    const s = make();
    await s.fromIssue({ key: 'GYM-1' });
    await s.agentSave({ key: 'GYM-1', versions: TABLES.booking.table });
    let v = await s.open({ id: 'GYM-1' });
    const rd = TABLES.booking.table.readings.find((r) => r.rules.some((x) => x.if.some((c) => c[2] === 48)));
    for (let k = 0; k < 9 && ['tap', 'seal'].includes(v.stage); k++)
      v = await s[v.stage]({
        id: v.id,
        rev: v.rev,
        sid: v.q.sid,
        way: play(
          rd,
          TABLES.booking.table.situations.find((x) => x.id === v.q.sid),
        ).key,
      });
    const code = `const build = (x) => ({ cancelled: true, refund: x.hours_before >= ${limit} && x.paid > 0 ? 'all' : 'none' });`;
    const r = await s.agentHandIn({ key: 'GYM-1', version: v.version, code, builder: 'Rovo' });
    say.push(r.not_finished_yet);
  }
  assert.equal(say[0], say[1]);
  assert.match(say[0], /a person has looked/);
});
