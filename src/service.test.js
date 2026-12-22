import test from 'node:test';
import { load } from './run.js';
import assert from 'node:assert/strict';
import { makeService, Oops } from './service.js';
import { shape, honest, play, check } from './core.js';
import * as samples from './samples.js';
import { TABLES } from './samples-data.js';

const memory = () => {
  const m = new Map(),
    copy = (x) => (x === undefined ? undefined : structuredClone(x));
  return {
    get: async (k) => copy(m.get(k)),
    set: async (k, v) => void m.set(k, copy(v)),
    del: async (k) => void m.delete(k),
    list: async (p) => [...m].filter(([k]) => k.startsWith(p)).map(([, v]) => copy(v)),
  };
};
const noJira = { issue: async () => null, visible: async () => new Set() },
  ann = { id: 'u1', name: 'Ann' },
  bo = { id: 'u2', name: 'Bo' };
const make = (over = {}) =>
  makeService({
    store: memory(),
    jira: noJira,
    now: () => new Date('2026-12-22T09:00:00Z'),
    me: ann,
    samples,
    ...over,
  });
const ticking = () => {
  let ms = Date.parse('2026-12-22T09:00:00Z');
  return () => new Date((ms += 60000));
};
const wayOf = (v, words) => v.q.ways.find((w) => w.say.includes(words)).key;
// taps "£80 is not refunded" at 2 hours, then seals "not refunded" at 30 hours
async function toBuild(s) {
  await s.loadSamples();
  let v = await s.open({ id: 'booking' });
  v = await s.tap({ id: v.id, rev: v.rev, sid: v.q.sid, way: wayOf(v, 'not refunded'), as: 'sample-grace' });
  return s.seal({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.says.key, as: 'sample-grace' });
}
const outcomes = (t, id, extra = {}) => ({
  ...Object.fromEntries(
    TABLES[t].table.situations.map((s) => [
      s.id,
      play(
        TABLES[t].table.readings.find((r) => r.id === id),
        s,
      ).then,
    ]),
  ),
  ...extra,
});

test('one press gives four different answers, one tap leaves one, and one more is sealed', async () => {
  const s = make();
  await s.loadSamples();
  let v = await s.open({ id: 'booking' });
  assert.equal(v.stage, 'tap');
  assert.equal(v.q.ways.length, 4);
  v = await s.tap({ id: v.id, rev: v.rev, sid: v.q.sid, way: wayOf(v, 'not refunded') });
  assert.equal(v.stage, 'seal');
  assert.equal(v.left, 1);
  assert.match(v.q.text, /30 hours/);
  assert.match(v.q.says.say, /not refunded/);
  v = await s.seal({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.says.key });
  assert.equal(v.stage, 'build');
});
test('the brief never contains the sealed example', async () => {
  const v = await toBuild(make()),
    sealed = v.taps.find((p) => p.sealed);
  assert.ok(v.brief.includes('2 hours before'));
  assert.ok(!v.brief.includes(`${sealed.text} ->`));
  assert.match(v.brief, /One more example is sealed/);
});
test('no answer to an AI agent gives the sealed example away', async () => {
  const jira = {
      issue: async (k) => ({ text: TABLES.booking.text, author: ann, people: [ann, bo] }),
      visible: async (k) => new Set(k),
    },
    s = make({ jira });
  await s.fromIssue({ key: 'GYM-1' });
  assert.equal((await s.agentSave({ key: 'GYM-1', versions: JSON.stringify(TABLES.booking.table) })).saved, true);
  let v = await s.open({ id: 'GYM-1' });
  v = await s.tap({ id: v.id, rev: v.rev, sid: v.q.sid, way: wayOf(v, 'not refunded') });
  v = await s.seal({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.says.key });
  const secret = v.taps.find((p) => p.sealed),
    leak = (x) =>
      JSON.stringify(x).includes(`${secret.text} ->`) || JSON.stringify(x).includes(`"case":"${secret.text}"`);
  for (const x of [
    await s.agentRequest({ key: 'GYM-1' }),
    await s.agentBrief({ key: 'GYM-1' }),
    await s.agentWhy({ words: 'cancel booking refund' }),
  ])
    assert.ok(!leak(x), JSON.stringify(x));
  const r = await s.agentHandIn({
    key: 'GYM-1',
    version: v.version,
    outcomes: JSON.stringify(outcomes('booking', 'C', { s2: { cancelled: true, refund: 'all' } })),
    builder: 'Claude Code',
  });
  assert.equal((await s.open({ id: 'GYM-1' })).builds.at(-1).by, 'Claude Code');
  assert.equal(r.sealed_example, 'failed');
  assert.ok(r.visible_examples.every((x) => x.passed));
  assert.ok(!JSON.stringify(r).includes('s2'), 'does not say which case it was');
});
test('a build that follows the visible taps but guesses the limit fails only on the sealed one', async () => {
  const s = make();
  let v = await toBuild(s);
  v = await s.handIn({
    id: v.id,
    rev: v.rev,
    version: v.version,
    by: 'x',
    outcomes: outcomes('booking', 'C', { s2: { cancelled: true, refund: 'all' } }),
  });
  assert.equal(v.stage, 'failed');
  const b = v.builds.at(-1);
  assert.equal(b.verdict.failedSealed, true);
  assert.equal(b.verdict.failedOpen, false);
  assert.match(b.rows.find((r) => r.sealed).say, /Anything paid comes back/);
  v = await s.unseal({ id: v.id, rev: v.rev });
  assert.equal(v.stage, 'seal', 'a new one can be sealed');
  v = await s.seal({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.says.key });
  assert.ok(v.brief.includes('30 hours before the booking starts. -> '), 'the opened example is in the brief now');
  v = await s.handIn({ id: v.id, rev: v.rev, version: v.version, by: 'x', outcomes: outcomes('booking', 'C') });
  assert.equal(v.stage, 'passed');
});
test('results count when they mean the same, however they are written', () => {
  const taps = [{ id: 'a', sid: 's1', then: { cancelled: true, refund: 'none' } }];
  assert.equal(check(taps, { s1: { cancelled: 'yes', refund: 'None.' } }).pass, true);
  assert.equal(check(taps, { s1: { cancelled: true } }).pass, false);
  assert.equal(check(taps, {}).pass, false);
  assert.equal(check([], {}).pass, false);
});
test('changing the number asks only the people whose own tap turns out differently', async () => {
  const s = make();
  let v = await toBuild(s);
  assert.deepEqual(
    v.rule.numbers.map((n) => n.from),
    [48],
  );
  v = await s.number({ id: v.id, rev: v.rev, from: 48, to: 40, as: 'sample-omar' });
  assert.equal(v.change, null, 'nobody’s tap changes');
  assert.match(v.brief, /within 40 hours/);
  v = await s.number({ id: v.id, rev: v.rev, from: 48, to: 24, as: 'sample-omar' });
  assert.deepEqual(
    v.change.asks.map((p) => p.name),
    ['Grace'],
  );
  assert.equal(v.change.broken.length, 1);
  assert.match(v.change.broken[0].now, /Anything paid comes back/);
  await assert.rejects(s.reply({ id: v.id, rev: v.rev, yes: true, as: 'sample-lena' }), Oops);
  const no = await s.reply({ id: v.id, rev: v.rev, yes: false, as: 'sample-grace' });
  assert.equal(no.change, null);
  assert.equal(no.rule.numbers[0].now, 40);
  v = await s.number({ id: v.id, rev: no.rev, from: 48, to: 24, as: 'sample-omar' });
  v = await s.reply({ id: v.id, rev: v.rev, yes: true, as: 'sample-grace' });
  assert.equal(v.rule.numbers[0].now, 24);
  assert.match(v.taps[1].say, /Anything paid/);
  assert.match(v.taps[1].was, /not refunded/);
});
test('work built from an older brief is marked old', async () => {
  const s = make();
  let v = await toBuild(s);
  const old = v.version;
  v = await s.number({ id: v.id, rev: v.rev, from: 48, to: 40, as: 'sample-grace' });
  v = await s.handIn({ id: v.id, rev: v.rev, version: old, by: 'x', outcomes: outcomes('booking', 'C') });
  assert.equal(v.stage, 'build');
  assert.equal(v.builds.at(-1).stale, true);
});
test('a request that goes against an earlier tap is flagged, with who said it', async () => {
  const s = make();
  await toBuild(s);
  const v = await s.open({ id: 'painless' }),
    marks = v.q.ways.map((w) => w.against?.by.name);
  assert.ok(marks.includes('Grace'), JSON.stringify(v.q.ways));
  const s2 = make();
  await s2.loadSamples();
  assert.ok(
    (await s2.open({ id: 'painless' })).q.ways.every((w) => !w.against),
    'nothing to clash with yet',
  );
  let b = await s2.open({ id: 'booking' });
  b = await s2.tap({ id: b.id, rev: b.rev, sid: b.q.sid, way: wayOf(b, 'Anything paid') });
  assert.ok(
    (await s2.open({ id: 'painless' })).q.ways.every((w) => !w.against),
    'agreeing taps don’t clash',
  );
});
test('your own words count when no version is right, and are never judged by the program', async () => {
  const s = make();
  await s.loadSamples();
  let v = await s.open({ id: 'booking' });
  v = await s.words({ id: v.id, rev: v.rev, sid: v.q.sid, words: 'Move it to another day instead' });
  assert.ok(v.taps[0].own);
  assert.equal(v.stage, 'seal');
  v = await s.seal({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.ways[0].key });
  assert.match(v.brief, /Move it to another day instead/);
  v = await s.handIn({ id: v.id, rev: v.rev, version: v.version, by: 'x', outcomes: outcomes('booking', 'A') });
  assert.equal(v.builds[0].rows.find((r) => r.sid === 's1').ok, null);
});
test('two people can’t overwrite each other', async () => {
  const s = make();
  await s.loadSamples();
  const v = await s.open({ id: 'booking' });
  await s.tap({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.ways[0].key });
  await assert.rejects(s.tap({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.ways[1].key }), Oops);
});
test('people only see tickets Jira lets them see, and answer only for themselves', async () => {
  const store = memory(),
    issue = async () => ({ text: TABLES.booking.text, author: ann, people: [ann, bo] }),
    open = { issue, visible: async (k) => new Set(k) },
    shut = { issue: async () => null, visible: async () => new Set() };
  const a = make({ store, jira: open });
  await a.fromIssue({ key: 'GYM-1' });
  await a.agentSave({ key: 'GYM-1', versions: TABLES.booking.table });
  const b = make({ store, jira: shut, me: bo });
  assert.equal((await b.home()).tickets.length, 0);
  await assert.rejects(b.open({ id: 'GYM-1' }), Oops);
  await assert.rejects(b.agentBrief({ key: 'GYM-1' }), Oops);
  assert.equal((await b.agentWhy({ words: 'cancel' })).found.length, 0);
  const v = await a.open({ id: 'GYM-1' });
  await assert.rejects(a.tap({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.ways[0].key, as: 'u2' }), Oops);
});
test('bad answers from an AI are refused with something it can fix', async () => {
  const s = make({
      jira: {
        issue: async () => ({ text: TABLES.booking.text, author: ann, people: [ann] }),
        visible: async (k) => new Set(k),
      },
    }),
    T = structuredClone(TABLES.booking.table);
  assert.equal((await s.agentSave({ key: 'GYM-1', versions: 'sorry, no' })).saved, false);
  T.readings[0].rules[0].if = [['constructor', '=', 1]];
  assert.match((await s.agentSave({ key: 'GYM-1', versions: T })).fix[0], /condition/);
  const U = structuredClone(TABLES.booking.table);
  U.readings[0].rules = [
    { if: [], then: { cancelled: false, refund: 'none' }, say: 'No.', means: 'Nobody can cancel.' },
  ];
  const r = await s.agentSave({ key: 'GYM-1', versions: '```json\n' + JSON.stringify(U) + '\n```' });
  assert.equal(r.saved, true);
  assert.match(r.thrown_out[0], /breaks this line/);
});
test('every sample has a sound shape, and one says it can’t be played', async () => {
  for (const [k, v] of Object.entries(TABLES)) {
    assert.deepEqual(shape(v.table), [], k);
    if (v.table.can_play) assert.equal(honest(v.table, v.text).dropped.length, 0, k);
  }
  const s = make();
  await s.loadSamples();
  assert.equal((await s.open({ id: 'checkin' })).stage, 'cannot');
  assert.equal((await s.open({ id: 'basket' })).stage, 'build');
});
test('why: finds who decided it, when, and in which case', async () => {
  const s = make();
  await toBuild(s);
  const r = await s.agentWhy({ words: 'why no refund when cancelling' });
  assert.equal(r.found[0].by, 'Grace');
  assert.equal(r.found[0].on, '2026-12-22');
  assert.equal((await s.agentWhy({ words: 'parking' })).found.length, 0);
});
test('samples come and go without touching real tickets', async () => {
  const s = make({
    jira: { issue: async () => ({ text: 'x', author: ann, people: [ann] }), visible: async (k) => new Set(k) },
  });
  await s.fromIssue({ key: 'GYM-1' });
  assert.equal((await s.loadSamples()).tickets.length, 24);
  assert.equal((await s.loadSamples()).tickets.length, 24);
  assert.deepEqual(
    (await s.clearSamples()).tickets.map((t) => t.id),
    ['GYM-1'],
  );
});
test('every saved program runs, never gets a false alarm, and wrong ones are tried again both ways', async () => {
  const n = { built: 0, failed: 0, second: 0, settled: 0, settledRight: 0, falseAlarms: 0 },
    fits = (id, r, b) =>
      TABLES[id].table.situations.every((x) => {
        const t = play(r, x).then,
          o = load(b.code).run(x.facts);
        return Object.keys(t).every((k) => o[k] === t[k]);
      });
  for (const [id, set] of Object.entries(samples.builds))
    if (!TABLES[id].table.real)
      for (const r of TABLES[id].table.readings) {
        const go = async () => {
          const s = make();
          await s.loadSamples();
          let v = await s.open({ id });
          if (v.taps.length) v = await s.restart({ id, rev: v.rev });
          const answer = async () => {
            for (let k = 0; k < 9 && ['tap', 'seal'].includes(v.stage); k++)
              v = await s[v.stage]({
                id,
                rev: v.rev,
                sid: v.q.sid,
                way: play(
                  r,
                  TABLES[id].table.situations.find((x) => x.id === v.q.sid),
                ).key,
              });
            return v;
          };
          await answer();
          return { s, v, answer };
        };
        let { s, v, answer } = await go();
        v = await s.sampleBuild({ id, rev: v.rev });
        n.built++;
        assert.ok(v.builds.at(-1).code.startsWith('const build = '));
        if (v.stage === 'failed') {
          n.failed++;
          if (fits(id, r, set[r.id].first)) n.falseAlarms++;
          v = await s.unseal({ id, rev: v.rev });
          if (v.stage === 'seal') {
            const w = play(
              r,
              TABLES[id].table.situations.find((x) => x.id === v.q.sid),
            ).key;
            v = await s.seal({ id, rev: v.rev, sid: v.q.sid, way: w });
          }
          v = await s.sampleBuild({ id, rev: v.rev });
          n.second += v.stage === 'passed';
          assert.equal(v.hasSamples, false, 'a saved program is used once');
        }
        if (set[r.id].settled) {
          ({ s, v } = await go());
          v = await s.settle({ id, rev: v.rev });
          v = await s.sampleBuild({ id, rev: v.rev });
          n.settled++;
          n.settledRight += v.stage === 'passed';
        }
      }
  assert.equal(n.built, 75);
  assert.equal(n.failed, 22);
  assert.equal(n.falseAlarms, 0);
  assert.ok(n.second >= 15, JSON.stringify(n));
  assert.ok(n.settled === 26 && n.settledRight >= 24, JSON.stringify(n));
  console.log(JSON.stringify(n));
});
test('the real ticket among the samples can be played to the end in every version, whichever answer someone gives', async () => {
  for (const pick of ['mine', 'code'])
    for (const r of TABLES.share.table.readings) {
      const s = make();
      await s.loadSamples();
      let v = await s.open({ id: 'share' });
      for (let k = 0; k < 9 && ['tap', 'seal'].includes(v.stage); k++)
        v = await s[v.stage]({
          id: 'share',
          rev: v.rev,
          sid: v.q.sid,
          way: play(
            r,
            TABLES.share.table.situations.find((x) => x.id === v.q.sid),
          ).key,
        });
      let asked = 0;
      for (let k = 0; k < 6 && v.hasSamples; k++) {
        v = await s.sampleBuild({ id: 'share', rev: v.rev });
        while (v.builds.at(-1).hunt?.found) {
          assert.match(v.builds.at(-1).hunt.found.text, /\. This time (it’s not true that )?the /);
          v = await s.found({ id: 'share', rev: v.rev, pick });
          asked++;
          if (v.stage !== 'passed') break;
        }
        if (v.canConfirm && !v.hasSamples) v = await s.ruleRight({ id: 'share', rev: v.rev });
      }
      assert.equal(v.stage, 'passed', `${r.name}, ${pick}`);
      assert.ok(asked >= 1);
    }
});
test('the person who tapped can accept a result the program called wrong, and nobody else can', async () => {
  const store = memory(),
    jira = {
      issue: async () => ({ text: TABLES.booking.text, author: ann, people: [ann, bo] }),
      visible: async (k) => new Set(k),
    },
    a = make({ store, jira }),
    b = make({ store, jira, me: bo });
  await a.fromIssue({ key: 'GYM-1' });
  await a.agentSave({ key: 'GYM-1', versions: TABLES.booking.table });
  let v = await a.open({ id: 'GYM-1' });
  v = await a.tap({ id: v.id, rev: v.rev, sid: v.q.sid, way: wayOf(v, 'not refunded') });
  v = await a.seal({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.says.key });
  v = await a.handIn({
    id: v.id,
    rev: v.rev,
    version: v.version,
    outcomes: outcomes('booking', 'C', { s2: { cancelled: true, refund: 'half' } }),
  });
  assert.equal(v.stage, 'failed');
  const bad = v.builds.at(-1).rows.find((r) => r.ok === false).tap;
  await assert.rejects(b.fine({ id: v.id, rev: v.rev, tap: bad }), Oops);
  v = await a.fine({ id: v.id, rev: v.rev, tap: bad });
  assert.equal(v.stage, 'passed');
});
test('after an envelope is opened, the next sealed case is the one closest to the limit, and a zero comes last', async () => {
  const v0 = make();
  let v = await toBuild(v0);
  v = await v0.handIn({
    id: v.id,
    rev: v.rev,
    version: v.version,
    outcomes: outcomes('booking', 'C', { s2: { cancelled: true, refund: 'all' } }),
  });
  v = await v0.unseal({ id: v.id, rev: v.rev });
  assert.match(v.q.text, /47 hours/);
});

test('when every version breaks the same check, the check was wrong and the versions stay (Rovo’s real answer for a ticket titled “Smart notification batching”)', () => {
  const sit = (id, n, m, u) => ({ id, text: id, facts: { waiting: n, minutes: m, active: u } }),
    rule = (cond, sent, wait) => ({ if: cond, then: { sent, wait }, say: 'x', means: 'y' });
  const T = {
    can_play: true,
    action: 'sends notifications',
    facts: { waiting: 'n', minutes: 'm', active: 'u' },
    results: { sent: 's', wait: 'w' },
    situations: [sit('s1', 5, 10, true), sit('s2', 1, 60, false), sit('s3', 1, 2, true), sit('s4', 10, 5, false)],
    lines: [{ quote: 'Smart notification batching', check: { if: [['waiting', '>', 0]], then: ['sent', '=', true] } }],
    readings: [
      {
        id: 'A',
        rules: [rule([['active', '=', true]], true, 0), rule([['waiting', '>', 10]], true, 0), rule([], false, 15)],
      },
      { id: 'B', rules: [rule([['minutes', '>=', 30]], true, 0), rule([], false, 5)] },
      { id: 'C', rules: [rule([['waiting', '>=', 10]], true, 0), rule([], false, 10)] },
    ],
  };
  assert.deepEqual(shape(T), []);
  assert.equal(honest(T, 'Smart notification batching').kept.length, 3);
  const one = { ...T, readings: [T.readings[1]] };
  assert.equal(honest(one, 'Smart notification batching').kept.length, 0);
  const fair = structuredClone(T);
  fair.readings[0].rules = [rule([], true, 0)];
  assert.deepEqual(
    honest(fair, 'Smart notification batching').dropped.map((x) => x.id),
    ['B', 'C'],
  );
});

test('the brief gives the exact values of the visible examples and never of the sealed one', async () => {
  const s = make();
  await s.loadSamples();
  let v = await s.open({ id: 'booking' });
  while (v.stage === 'tap') v = await s.tap({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.ways[0].key, as: v.me.id });
  assert.equal(v.stage, 'seal');
  const sealed = v.q.text;
  v = await s.seal({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.ways[0].key, as: v.me.id });
  const head = v.brief.split('One more example is sealed')[0];
  assert.match(head, /As values: \w+ = /);
  assert.ok(!head.includes(sealed));
});

test('your own case becomes the question, joins the check, and goes away when you start again', async () => {
  const s = make();
  await s.loadSamples();
  let v = await s.open({ id: 'expenses' });
  assert.equal(v.stage, 'tap');
  assert.deepEqual(Object.keys(v.play.facts), Object.keys(v.q.facts));
  await assert.rejects(
    s.ownCase({ id: v.id, rev: v.rev, facts: { ...v.q.facts, claim_total: 'lots' } }),
    /Use a number/,
  );
  await assert.rejects(
    s.ownCase({
      id: v.id,
      rev: v.rev,
      facts: { claim_total: 10, biggest_item: 10, is_manager: false, manager_away: false },
    }),
    /same thing/,
  );
  v = await s.ownCase({
    id: v.id,
    rev: v.rev,
    facts: { claim_total: 990, biggest_item: 330, is_manager: false, manager_away: false },
  });
  assert.equal(v.q.sid, 'own1');
  assert.match(v.q.text, /990/);
  assert.ok(v.q.ways.length > 1);
  while (['tap', 'seal'].includes(v.stage))
    v = await s[v.stage]({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.ways[0].key });
  assert.equal(v.hasSamples, false);
  await assert.rejects(s.sampleBuild({ id: v.id, rev: v.rev }), /no saved build/);
  assert.match(v.brief, /own1/);
  v = await s.restart({ id: v.id, rev: v.rev });
  assert.ok(!(await s.open({ id: 'expenses' })).play.readings.some(() => false));
  assert.notEqual(v.q.sid, 'own1');
  assert.equal(v.log.length, 0);
});
test('people and AIs who worked from an older answer are named, with what changed', async () => {
  const s = make({ now: ticking() });
  await s.loadSamples();
  let v = await s.open({ id: 'booking' });
  while (['tap', 'seal'].includes(v.stage))
    v = await s[v.stage]({
      id: v.id,
      rev: v.rev,
      sid: v.q.sid,
      way: play(
        TABLES.booking.table.readings.find((r) => r.id === 'C'),
        TABLES.booking.table.situations.find((x) => x.id === v.q.sid),
      ).key,
      as: 'sample-grace',
    });
  const rev = v.rev;
  v = await s.took({ id: v.id });
  assert.equal(v.rev, rev, 'taking a brief never blocks an edit');
  assert.deepEqual(v.outdated, []);
  const n = v.rule.numbers[0];
  v = await s.number({ id: v.id, rev: v.rev, from: n.from, to: 24, as: 'sample-omar' });
  if (v.stage === 'change') {
    assert.deepEqual(v.outdated, []);
    v = await s.reply({ id: v.id, rev: v.rev, yes: true, as: 'sample-grace' });
  }
  assert.equal(v.outdated.length, 1);
  assert.equal(v.outdated[0].me, true);
  assert.match(v.outdated[0].since[0], /Omar changed 48 to 24/);
  assert.equal(v.hasSamples, false, 'a saved build never stands for a changed number');
  assert.ok(v.log.some((e) => e.what === 'changed' && e.asked.includes('Grace')));
  assert.ok(v.log.filter((e) => e.what === 'sealed').length === 1);
  v = await s.took({ id: v.id });
  assert.deepEqual(v.outdated, []);
});
test('an AI that comes back for the brief is told what changed', async () => {
  const s = make({
    now: ticking(),
    jira: {
      issue: async () => ({ text: TABLES.booking.text, author: ann, people: [ann] }),
      visible: async (k) => new Set(k),
    },
  });
  await s.agentSave({ key: 'GYM-1', versions: structuredClone(TABLES.booking.table) });
  let v = await s.open({ id: 'GYM-1' });
  while (['tap', 'seal'].includes(v.stage))
    v = await s[v.stage]({
      id: v.id,
      rev: v.rev,
      sid: v.q.sid,
      way: play(
        TABLES.booking.table.readings.find((r) => r.id === 'C'),
        TABLES.booking.table.situations.find((x) => x.id === v.q.sid),
      ).key,
    });
  const a = await s.agentBrief({ key: 'GYM-1' });
  assert.equal(a.ready, true);
  assert.equal(a.changed_since_you_last_read_it, undefined);
  v = await s.open({ id: 'GYM-1' });
  v = await s.number({ id: v.id, rev: v.rev, from: v.rule.numbers[0].from, to: 24 });
  assert.equal((await s.open({ id: 'GYM-1' })).outdated[0].by, 'Your AI');
  assert.match((await s.agentBrief({ key: 'GYM-1' })).changed_since_you_last_read_it.join(), /changed 48 to 24/);
  assert.ok(!JSON.stringify(await s.agentBrief({ key: 'GYM-1' })).includes(v.taps.find((p) => p.sealed).say + ' ('));
});
test('samples never count as decisions on real tickets, and sample teams don’t mix', async () => {
  const s = make({
    jira: {
      issue: async () => ({ text: TABLES.painless.text, author: ann, people: [ann] }),
      visible: async (k) => new Set(k),
    },
  });
  await s.loadSamples();
  let v = await s.open({ id: 'booking' });
  while (['tap', 'seal'].includes(v.stage))
    v = await s[v.stage]({
      id: v.id,
      rev: v.rev,
      sid: v.q.sid,
      way: play(
        TABLES.booking.table.readings.find((r) => r.id === 'C'),
        TABLES.booking.table.situations.find((x) => x.id === v.q.sid),
      ).key,
    });
  assert.ok(
    (await s.open({ id: 'painless' })).q.ways.some((w) => w.against),
    'same team is warned',
  );
  const a = await s.agentRequest({ key: 'GYM-2' });
  assert.deepEqual(a.said_on_other_requests, []);
  assert.deepEqual(a.names_already_used, {});
  await s.agentSave({ key: 'GYM-2', versions: structuredClone(TABLES.painless.table) });
  assert.ok((await s.open({ id: 'GYM-2' })).q.ways.every((w) => !w.against));
  assert.match((await s.agentWhy({ words: 'refund booking' })).found[0].note, /made-up/);
});
test('an agent can list open tickets, and sees which are already here', async () => {
  const s = make({
    jira: {
      issue: async () => ({ text: 'x', author: ann, people: [ann] }),
      visible: async (k) => new Set(k),
      open: async (p) => [
        { ticket: 'GYM-1', type: 'Task', request: 'x' },
        { ticket: 'GYM-2', type: 'Bug', request: p },
      ],
    },
  });
  await s.fromIssue({ key: 'GYM-1' });
  const r = await s.agentOpenTickets({ project: 'gym' });
  assert.deepEqual(
    r.tickets.map((t) => t.in_this_app),
    ['opened, no versions yet', 'no'],
  );
  assert.equal(r.tickets[1].request, 'GYM');
  assert.match((await s.agentOpenTickets({ project: 'x" OR 1=1' })).problem, /project key/);
});

test('the sealed case never repeats what the visible answers already give away, when another is left', async () => {
  for (const [id, { table: T }] of Object.entries(TABLES))
    if (T.can_play)
      for (const r of T.readings) {
        const s = make();
        await s.loadSamples();
        let v = await s.open({ id });
        if (v.taps.length) v = await s.restart({ id, rev: v.rev });
        while (v.stage === 'tap')
          v = await s.tap({
            id,
            rev: v.rev,
            sid: v.q.sid,
            way: play(
              r,
              T.situations.find((x) => x.id === v.q.sid),
            ).key,
          });
        if (v.stage !== 'seal') continue;
        const parts = (sid) => {
            const g = {};
            for (const x of T.readings)
              (g[
                play(
                  x,
                  T.situations.find((q) => q.id === sid),
                ).key
              ] ??= []).push(x.id);
            return Object.values(g).map(String).sort().join('|');
          },
          seen = v.taps.map((p) => parts(p.sid)),
          left = T.situations.filter((x) => !v.taps.some((p) => p.sid === x.id) && !Object.values(x.facts).includes(0));
        const better = left.some((x) => !seen.includes(parts(x.id)) && parts(x.id).includes('|'));
        if (better)
          assert.ok(!seen.includes(parts(v.q.sid)) && parts(v.q.sid).includes('|'), `${id}/${r.id} sealed ${v.q.sid}`);
      }
});
test('someone says the guessed number is right: the builder is told, and the sealed answer stays sealed', async () => {
  let s = make(),
    v = await toBuild(s);
  assert.ok(!v.brief.includes('within 48 hours'));
  v = await s.settle({ id: v.id, rev: v.rev, as: 'sample-omar' });
  assert.match(v.brief, /Also settled:\n- .*within 48 hours/);
  assert.ok(v.taps.some((p) => p.sealed));
  assert.ok(v.rule.numbers.every((n) => n.set));
  assert.match(JSON.stringify(v.log), /settled/);
  await assert.rejects(s.settle({ id: v.id, rev: v.rev }), /no guess left/);
});
test('a reason is kept with the answer, reaches builders and people, and never changes the check', async () => {
  const jira = {
      issue: async () => ({ text: TABLES.booking.text, author: ann, people: [ann, bo] }),
      visible: async (k) => new Set(k),
    },
    store = memory(),
    s = make({ jira, store }),
    b = make({ jira, store, me: bo });
  await s.agentSave({ key: 'GYM-1', versions: structuredClone(TABLES.booking.table) });
  let v = await s.open({ id: 'GYM-1' });
  v = await s.tap({ id: v.id, rev: v.rev, sid: v.q.sid, way: wayOf(v, 'not refunded') });
  v = await s.seal({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.says.key });
  const n = v.version,
    tap = v.taps.find((p) => !p.sealed),
    hid = v.taps.find((p) => p.sealed);
  await assert.rejects(b.because({ id: v.id, rev: v.rev, tap: tap.id, why: 'because' }), /Only Ann/);
  await assert.rejects(s.because({ id: v.id, rev: v.rev, tap: hid.id, why: 'secret' }), /isn’t here/);
  v = await s.because({ id: v.id, rev: v.rev, tap: tap.id, why: 'We can’t refill the room that late.' });
  assert.equal(v.version, n);
  assert.match(v.brief, /because: We can’t refill/);
  assert.match((await s.agentWhy({ words: 'cancel' })).found[0].reason, /refill/);
});
test('an agent can’t find the sealed answer by handing in again and again', async () => {
  const jira = {
      issue: async () => ({ text: TABLES.booking.text, author: ann, people: [ann] }),
      visible: async (k) => new Set(k),
      open: async () => [{ ticket: 'GYM-1' }],
    },
    s = make({ jira });
  await s.agentSave({ key: 'GYM-1', versions: structuredClone(TABLES.booking.table) });
  let v = await s.open({ id: 'GYM-1' });
  v = await s.tap({ id: v.id, rev: v.rev, sid: v.q.sid, way: wayOf(v, 'not refunded') });
  v = await s.seal({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.says.key });
  const go = (o, version = v.version) => s.agentHandIn({ key: 'GYM-1', version, outcomes: o }),
    good = outcomes('booking', 'C');
  assert.equal((await go(good, v.version - 1)).received, false);
  assert.match((await go({ ...good, s1: { cancelled: false, refund: 'none' } })).sealed_example, /Not told/);
  assert.equal((await go(good)).sealed_example, 'passed');
  const { [v.taps.find((p) => p.sealed).sid]: _, ...without } = good;
  assert.match((await go(without)).sealed_example, /already told once/);
  assert.equal((await s.agentOpenTickets({})).tickets[0].in_this_app, 'built and checked');
});
test('an answer in someone’s own words means no version’s rule is shown or sent', async () => {
  const s = make();
  await s.loadSamples();
  let v = await s.open({ id: 'booking' });
  v = await s.words({ id: v.id, rev: v.rev, sid: v.q.sid, words: 'Ask the manager first' });
  while (v.stage === 'seal') v = await s.seal({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.ways[0].key });
  assert.equal(v.rule, undefined);
  assert.ok(!v.brief.includes('Also settled'));
  await assert.rejects(s.number({ id: v.id, rev: v.rev, from: 48, to: 40 }), /nothing to change/);
  assert.equal(v.hasSamples, false);
});
test('a badly written line from an AI is left out instead of breaking the save', async () => {
  const s = make({
      jira: {
        issue: async () => ({ text: TABLES.booking.text, author: ann, people: [ann] }),
        visible: async (k) => new Set(k),
      },
    }),
    T = structuredClone(TABLES.booking.table);
  T.lines = [
    { quote: 'cancel a booking', check: { if: [], then: { cancelled: true } } },
    { quote: 'cancel', check: { if: 'x', then: ['a'] } },
    null,
  ];
  assert.equal((await s.agentSave({ key: 'GYM-1', versions: T })).saved, true);
});
test('a ticket edited after people answered is flagged, and starting again uses the new text', async () => {
  let text = TABLES.booking.text;
  const s = make({
    jira: { issue: async () => ({ text, author: ann, people: [ann] }), visible: async (k) => new Set(k) },
  });
  await s.agentSave({ key: 'GYM-1', versions: structuredClone(TABLES.booking.table) });
  let v = await s.open({ id: 'GYM-1' });
  v = await s.tap({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.ways[0].key });
  assert.equal(v.edited, false);
  text = 'Let guests cancel a booking up to two days before.';
  v = await s.fromIssue({ key: 'GYM-1' });
  assert.equal(v.edited, true);
  assert.equal((await s.agentBrief({ key: 'GYM-1' })).ready, false);
  v = await s.restart({ id: v.id, rev: v.rev });
  assert.equal(v.text, text);
  assert.equal(v.stage, 'versions');
  assert.equal(v.edited, false);
});
const CODE_C =
  'function build(x) { if (x.hours_before >= 48 || x.paid === 0) return { cancelled: true, refund: "all" }; return { cancelled: true, refund: "none" }; }';
test('code from an AI is really run, on every case and on many more', async () => {
  const s = make();
  let v = await toBuild(s);
  v = await s.handIn({
    id: v.id,
    rev: v.rev,
    version: v.version,
    by: 'Rovo',
    outcomes: 'Here is the function:\n```js\n' + CODE_C + '\n```',
  });
  const b = v.builds.at(-1);
  assert.equal(v.stage, 'passed');
  assert.ok(b.code.startsWith('function build'));
  assert.ok(b.hunt.tried > 30 && b.hunt.differ === 0 && !b.hunt.found, JSON.stringify(b.hunt));
  for (const [bad, why] of [
    ['function build(x) { return fetch("https://example.com") }', /fetch/],
    ['function build(x) { return {', /writing mistake/],
    ['nothing useful', /Send the code/],
    ['const a = () => 5', /return an object/],
  ])
    await assert.rejects(s.handIn({ id: v.id, rev: v.rev, version: v.version, by: 'x', outcomes: bad }), why);
});
test('code that passes every answer but parts ways elsewhere leads to one question, and the answer joins the check', async () => {
  const s = make();
  let v = await toBuild(s),
    code = CODE_C.replace('if (x', 'if (x.hours_before === 100) return { cancelled: false, refund: "none" }; if (x');
  v = await s.handIn({ id: v.id, rev: v.rev, version: v.version, by: 'Rovo', outcomes: code });
  let f = v.builds.at(-1).hunt.found;
  assert.equal(v.stage, 'passed');
  assert.equal(f.facts.hours_before, 100);
  assert.ok((await s.home()).tickets.find((t) => t.id === v.id).asks);
  const was = v.version;
  await assert.rejects(s.found({ id: v.id, rev: v.rev, pick: 'x' }), /Pick one/);
  const yes = await s.found({ id: v.id, rev: v.rev, pick: 'mine' });
  assert.equal(yes.stage, 'failed');
  assert.equal(yes.version, was + 1);
  assert.match(yes.brief, /hunt1: .*But /);
  assert.ok(yes.rule, 'the chosen version still stands');
  assert.equal(yes.builds.length, 1);
  assert.equal(yes.builds[0].hunt, undefined);
  const fixed = await s.handIn({ id: v.id, rev: yes.rev, version: yes.version, by: 'Rovo', outcomes: CODE_C });
  assert.equal(fixed.stage, 'passed');
  assert.equal(fixed.builds.at(-1).hunt.found, null);
  const s2 = make();
  v = await toBuild(s2);
  v = await s2.handIn({ id: v.id, rev: v.rev, version: v.version, by: 'Rovo', outcomes: code });
  const ok = await s2.found({ id: v.id, rev: v.rev, pick: 'code' });
  assert.equal(ok.stage, 'passed');
  assert.ok(ok.rule, 'an exception doesn’t throw the version away');
  assert.equal(ok.builds.at(-1).hunt.found, null, 'the same difference is never asked twice');
  assert.equal(ok.version, v.version);
  const n = await s2.number({ id: v.id, rev: ok.rev, from: 48, to: 50 });
  assert.ok(!n.change, 'an exception never blocks a new number');
  const s3 = make();
  v = await toBuild(s3);
  v = await s3.handIn({ id: v.id, rev: v.rev, version: v.version, by: 'Rovo', outcomes: code });
  f = v.builds.at(-1).hunt;
  const no = await s3.found({ id: v.id, rev: v.rev, pick: 'never' }),
    g = no.builds.at(-1).hunt;
  assert.equal(no.stage, 'passed');
  assert.ok(g.differ < f.differ);
  assert.equal(no.taps.length, v.taps.length);
  const again = await s3.restart({ id: v.id, rev: no.rev });
  assert.ok(!again.play?.readings.length || again.stage === 'tap');
});
test('an agent hands in code, and only a person hears that more was found', async () => {
  const jira = {
      issue: async () => ({ text: TABLES.booking.text, author: ann, people: [ann, bo] }),
      visible: async (k) => new Set(k),
    },
    ready = async () => {
      const s = make({ jira });
      await s.fromIssue({ key: 'GYM-1' });
      await s.agentSave({ key: 'GYM-1', versions: TABLES.booking.table });
      let v = await s.open({ id: 'GYM-1' });
      v = await s.tap({ id: v.id, rev: v.rev, sid: v.q.sid, way: wayOf(v, 'not refunded') });
      return { s, v: await s.seal({ id: v.id, rev: v.rev, sid: v.q.sid, way: v.q.says.key }) };
    },
    { s, v } = await ready();
  const code = CODE_C.replace(
    'if (x',
    'if (x.hours_before === 100) return { cancelled: false, refund: "none" }; if (x',
  );
  const r = await s.agentHandIn({ key: 'GYM-1', version: v.version, code, builder: 'Rovo' }),
    same = await (async () => {
      const { s: o, v: w } = await ready();
      return o.agentHandIn({ key: 'GYM-1', version: w.version, code: CODE_C, builder: 'Rovo' });
    })();
  assert.equal(r.received, true);
  assert.deepEqual(r, same, 'the reply is the same whether or not something was found');
  assert.match(r.checked, /ran the code/);
  assert.ok((await s.open({ id: 'GYM-1' })).builds.at(-1).hunt.found);
  assert.equal((await s.open({ id: 'GYM-1' })).builds.at(-1).hunt.every, false);
  const bad = await s.agentHandIn({
    key: 'GYM-1',
    version: v.version,
    code: 'function build(x) { return process.env }',
  });
  assert.equal(bad.received, false);
  assert.match(bad.fix, /process/);
  assert.equal((await s.agentHandIn({ key: 'GYM-1', version: v.version })).received, false);
});
test('any AI gets the format with the ticket, and the example in it really works', async () => {
  const tickets = { 'GYM-1': { key: 'GYM-1', text: 'Let guests cancel a booking.', by: bo } },
    s = make({
      jira: { issue: async (k) => tickets[k] || null, visible: async (k) => new Set(k.filter((x) => tickets[x])) },
    });
  const early = await s.agentBrief({ key: 'GYM-1' });
  assert.equal(early.ready, false);
  assert.match(early.why, /No versions have been written yet. Call get-request/);
  await assert.rejects(() => s.agentBrief({ key: 'GYM-9' }), Oops);
  const got = await s.agentRequest({ key: 'GYM-1' }),
    { example, rules } = got.how_to_write_versions;
  assert.deepEqual(shape(example), []);
  assert.ok(rules.length > 5);
  const v = await s.agentSave({ key: 'GYM-1', versions: JSON.stringify(example) });
  assert.equal(v.saved, true);
  assert.deepEqual(v.thrown_out, []);
  assert.match((await s.agentBrief({ key: 'GYM-1' })).why, /tap the version/);
});
test('what Claude Code really sent first is turned down with words that say how to fix it', async () => {
  const { FORMAT } = await import('./format.js'),
    bad = (change) => {
      const t = structuredClone(FORMAT.example);
      change(t);
      return shape(t).join(' ');
    };
  assert.match(
    bad((t) => (t.facts = ['hours_before', 'paid'])),
    /facts must be an object, such as/,
  );
  assert.match(
    bad((t) => (t.readings[0].id = 'swap_one_phrase')),
    /at most 12 letters/,
  );
  const when = bad((t) =>
    t.readings[1].rules.forEach((r) => {
      r.when = r.if;
      delete r.if;
    }),
  );
  assert.match(when, /Every rule needs "if" with a list of \[fact, sign, value\]/);
  assert.match(when, /must have "if": \[\]/);
  assert.match(
    bad((t) => {
      t.situations = Array.from({ length: 8 }, () => ({}));
      t.readings = Array.from({ length: 5 }, (_, i) => ({ id: 'r' + i, rules: [] }));
    }),
    /And \d+ more like these/,
  );
});
