// Everything the app can do with a request. Storage, the clock and Jira are handed in, so this runs the same in Forge, in the browser trial and in the tests.
import {
  factName,
  showNumbers,
  play,
  shape,
  honest,
  split,
  toSeal,
  waysFor,
  guesses,
  withNumbers,
  describe,
  check,
  clashes,
  hunt,
  same,
  edges,
  NUMBER,
} from './core.js';
import { asTests } from './tests.js';
import { load, Refused } from './run.js';
import { Oops } from './oops.js';
import { FORMAT } from './format.js';

const PRE = 't:',
  cut = (s, n) =>
    String(s ?? '')
      .trim()
      .slice(0, n);
export { Oops };
const need = (c, m) => {
  if (!c) throw new Oops(m);
};
const CHANGED = 'Someone else just changed this. You’re now looking at the latest version.';
// The part of an AI's reply between the first and the last bracket, without the words around it.
const inside = (s, a, b) => s.slice(Math.max(0, s.indexOf(a)), s.lastIndexOf(b) + 1);
const inWords = (T, f) =>
  Object.entries(f)
    .map(
      ([k, v]) =>
        `${T.facts[k].replace(/ *\(?true or false\)?/i, '').replace(/^./, (c) => c.toUpperCase())}: ${v === true ? 'yes' : v === false ? 'no' : v}`,
    )
    .join('. ') + '.';
const uid = () => Math.random().toString(36).slice(2, 9);

export function makeService({ store, jira, now, me, samples }) {
  const at = () => now().toISOString();
  const all = async () => {
    const list = await store.list(PRE),
      keys = list.filter((t) => t.key).map((t) => t.key),
      ok = keys.length ? await jira.visible(keys) : new Set();
    return list.filter((t) => !t.key || ok.has(t.key)); // people only see what Jira lets them see
  };
  const get = async (id) => {
    const t = await store.get(PRE + id);
    need(t, 'That request isn’t here any more.');
    if (t.key) need((await jira.visible([t.key])).has(t.key), 'You can’t open this ticket in Jira.');
    return t;
  };
  const save = async (t) => {
    t.born ??= uid();
    const next = (t.rev || 0) + 1;
    if (store.claim) need(await store.claim(`claim:${t.id}:${t.born}:${next}`), CHANGED);
    t.rev = next;
    t.at = at();
    await store.set(PRE + t.id, t);
    return t;
  };
  const edit = async (id, rev, f) => {
    const t = await get(id);
    need(rev == null || rev === t.rev, CHANGED);
    await f(t);
    return view(await save(t));
  };
  // In the sample team one person can play everybody. On real tickets you are only ever yourself.
  const actor = (t, as) => {
    if (!as || as === me.id) return me;
    need(t.sample, 'You can only answer for yourself.');
    const p = t.people.find((x) => x.id === as);
    need(p, 'That person isn’t on this request.');
    return p;
  };

  // Real tickets and made-up teams are kept apart, so a sample never counts as a decision on real work.
  const group = (t) => (t.sample ? 'sample ' + (t.team || '') : 'real');
  const decided = (list, near) =>
    list
      .filter((t) => !near || (t.id !== near.id && group(t) === group(near)))
      .flatMap((t) =>
        t.taps.map((p) => ({ ...p, ticket: t.id, key: t.key || t.label, request: t.text, sample: !!t.sample })),
      );
  const isOwn = (sid) => /^own\d/.test(sid),
    isFound = (sid) => /^hunt\d/.test(sid);
  // A saved sample build only stands for the brief it was really made from: the sample's own cases, the AI's own numbers, one first try, one after the envelope was opened, one after the guessed numbers were settled. A plus means the app then found a difference and someone chose their own version.
  const unsettled = (t, r) =>
    r
      ? guesses(
          t.table.readings.find((x) => x.id === r.id),
          t.text,
          t.numbers,
        ).filter((g) => !g.set)
      : [];
  const savedTry = (t, r) => {
    const set = t.sample && samples?.builds?.[t.id]?.[r?.id],
      opened = t.taps.some((p) => p.wasSealed),
      nums = Object.entries(t.numbers),
      asked = t.taps.filter((p) => p.hunted),
      last = t.builds.at(-1),
      k = t.ruleOk
        ? set?.rule && set.rule.after === last?.saved
          ? 'rule'
          : null
        : asked.length
          ? last?.saved && !last.verdict.pass && !asked.some((p) => p.except) && !t.okay?.length && !t.never?.length
            ? last.saved + '+'
            : null
          : nums.length
            ? opened || nums.some(([a, b]) => Number(a) !== b) || unsettled(t, r).length
              ? null
              : 'settled'
            : opened
              ? 'second'
              : 'first';
    return set?.[k] && !t.taps.some((p) => p.own || isOwn(p.sid)) && !t.builds.some((b) => b.saved === k) ? k : null;
  };

  function derive(t) {
    if (!t.table) return { stage: 'versions' };
    if (!t.table.can_play) return { stage: 'cannot' };
    const versions = t.table.readings.map((r) => withNumbers(r, t.numbers)),
      done = t.taps.map((p) => p.sid),
      firm = t.taps.filter((p) => p.then && !p.except),
      rest = versions.filter((r) => firm.every((p) => play(r, { facts: p.facts })?.key === keyOfTap(p)));
    const words = t.taps.some((p) => !p.then),
      sealed = t.taps.find((p) => p.sealed),
      build = t.builds.at(-1),
      kept = rest.find((r) => r.id === t.chose),
      chosen = words ? null : kept || rest[0],
      out = { versions, rest, sealed, chosen };
    if (t.change) return { ...out, stage: 'change' };
    const own =
      !words && !kept && t.focus && !done.includes(t.focus) && t.table.situations.find((s) => s.id === t.focus);
    if (own) {
      const ways = waysFor(rest, own);
      if (ways.length > 1) return { ...out, stage: 'tap', q: { s: own, ways } };
    }
    if (!words && !kept) {
      const q = split(t.table, rest, done);
      if (q) return { ...out, stage: 'tap', q };
    }
    if (!sealed && !t.nothingToSeal) {
      const q = toSeal(t.table, versions, done, chosen);
      if (q) return { ...out, stage: 'seal', q, says: chosen ? play(chosen, q.s) : null };
    }
    if (build && build.version === t.version) return { ...out, stage: build.verdict.pass ? 'passed' : 'failed' };
    return { ...out, stage: 'build' };
  }
  const keyOfTap = (p) =>
    JSON.stringify(
      Object.keys(p.then)
        .sort()
        .map((k) => [k, p.then[k]]),
    );

  async function view(t, others) {
    const d = derive(t),
      T = t.table,
      dec = decided(others || (await all()), t),
      out = {
        id: t.id,
        rev: t.rev,
        key: t.key,
        label: t.label,
        sample: !!t.sample,
        source: t.source,
        text: t.text,
        author: t.author,
        people: t.people,
        me,
        version: t.version,
        stage: d.stage,
        taps: t.taps,
        change: t.change || null,
        waiting: t.waiting || null,
        results: T?.results,
        action: T?.action?.replace(/^(tap|press|click)( on)? /i, ''),
        note: T && !T.can_play ? T.why_not : '',
        dropped: t.dropped || [],
        log: log(t),
        team: t.team,
        edited: !!t.newText && t.newText !== t.text,
      };
    if (!d.versions) return out;
    const hits = Object.fromEntries(d.versions.map((r) => [r.id, clashes(T, r, dec)]));
    out.total = d.versions.length;
    out.left = d.rest.length;
    if (d.q)
      out.q = {
        sid: d.q.s.id,
        text: d.q.s.text,
        facts: d.q.s.facts,
        says: d.says ? { key: d.says.key, say: d.says.say, means: d.says.means } : null,
        ways: d.q.ways.map((w) => ({
          key: w.key,
          say: w.say,
          means: w.means,
          against: w.readings.every((r) => hits[r].length) ? pick(hits[w.readings[0]][0]) : null,
        })),
      };
    if (d.stage === 'tap')
      out.play = {
        facts: T.facts,
        values: Object.fromEntries(
          Object.keys(T.facts).map((k) => [k, [...new Set(T.situations.map((s) => s.facts[k]))]]),
        ),
        readings: d.rest,
        canAdd: T.situations.filter((s) => isOwn(s.id)).length < 3,
      };
    const r = d.chosen;
    if (r && !['tap', 'cannot', 'versions'].includes(d.stage)) {
      const raw = T.readings.find((x) => x.id === r.id);
      out.rule = {
        lines: r.rules.map((x) => x.means),
        numbers: guesses(raw, t.text, t.numbers),
        cases: T.situations.map((s) => ({ sid: s.id, text: s.text, say: play(r, s).say })),
      };
      out.against = hits[r.id].map(pick);
    }
    if (['build', 'failed', 'passed'].includes(d.stage)) out.brief = brief(t);
    if (!others) out.outdated = await outdated(t);
    out.builds = t.builds.map((b) => ({
      ...b,
      stale: b.version !== t.version,
      rows: b.verdict.rows.map((x) => ({
        ...x,
        say: x.got
          ? describe(
              T,
              d.versions,
              T.situations.find((s) => s.id === x.sid),
              x.got,
            )
          : 'No answer',
      })),
    }));
    out.canSealAgain = T.situations.some((s) => !t.taps.some((p) => p.sid === s.id));
    out.hasSamples = !!savedTry(t, d.chosen);
    const set = t.sample && samples?.builds?.[t.id]?.[r?.id];
    out.ruleOk = t.ruleOk || null;
    out.canConfirm =
      !!r &&
      !t.ruleOk &&
      d.stage === 'failed' &&
      (!t.sample || (!!set?.rule && set.rule.after === t.builds.at(-1).saved));
    if (r && d.stage === 'passed') out.edges = edges(T, r);
    return out;
  }
  // Who took a brief, and which one. Kept apart from the request, so taking a brief never gets in the way of somebody's edit.
  const took = async (t, by, id) => {
    const list = (await store.get('took:' + t.id)) || [];
    await store.set(
      'took:' + t.id,
      [...list.filter((x) => x.id !== id), { id, by, version: t.version, at: at() }].slice(-20),
    );
  };
  // Recall: people and AIs who worked from an answer that has changed since, and what changed.
  async function outdated(t) {
    const old = ((await store.get('took:' + t.id)) || []).filter((x) => x.version < t.version);
    if (!old.length) return [];
    const events = log(t).filter((e) =>
      ['changed', 'settled', 'confirmed', 'opened', 'tapped', 'wrote'].includes(e.what),
    );
    return old.map((x) => ({
      ...x,
      by: x.id === 'agent ' + me.id ? 'Your AI' : x.by === 'An AI for A teammate' ? 'A teammate’s AI' : x.by,
      me: x.id === me.id,
      since: events
        .filter((e) => e.at > x.at)
        .map((e) =>
          e.what === 'changed'
            ? `${e.by} changed ${e.was} to ${e.to}`
            : e.what === 'settled'
              ? `${e.by} said ${e.to} is right`
              : e.what === 'confirmed'
                ? `${e.by} confirmed the rule`
                : e.what === 'opened'
                  ? 'the sealed answer was opened'
                  : `${e.by} answered “${e.say}”`,
        ),
    }));
  }
  // Everything that happened to a request, oldest first. A sealed answer is shown to people only, never to a builder.
  function log(t) {
    const nm = (p) => (p.id === me.id ? 'You' : p.name);
    return [
      ...t.taps.map((p) => ({
        at: p.at,
        by: nm(p.by),
        what: p.sealed || p.wasSealed ? 'sealed' : p.own ? 'wrote' : 'tapped',
        text: p.text,
        say: p.first || p.say,
      })),
      ...(t.history || []).map((h) => ({
        at: h.at,
        by: nm(h.no || h.opened || h.settled || h.rule || h.by),
        what: h.rule ? 'confirmed' : h.no ? 'kept' : h.opened ? 'opened' : h.settled ? 'settled' : 'changed',
        was: h.was,
        to: h.to,
        asked: (h.asked || []).map(nm),
      })),
      ...t.builds.map((b) => ({
        at: b.at,
        by: b.by,
        what: b.verdict.nothing ? 'unchecked' : b.verdict.pass ? 'passed' : 'failed',
      })),
    ].sort((a, b) => a.at.localeCompare(b.at));
  }
  const pick = (h) => h && { by: h.by, at: h.at, key: h.key, ticket: h.ticket, text: h.text, say: h.say, now: h.now };

  // What the builder gets, person or AI. The sealed tap is left out and only mentioned.
  function brief(t) {
    const T = t.table,
      seen = t.taps.filter((p) => !p.sealed),
      allowed = Object.fromEntries(
        Object.keys(T.results).map((k) => [
          k,
          [...new Set(T.readings.flatMap((r) => T.situations.map((s) => play(r, s)?.then[k])))],
        ]),
      );
    const set = Object.keys(t.numbers),
      r = derive(t).chosen,
      rules =
        set.length && r
          ? r.rules
              .map((x) => x.means)
              .filter((m) => Object.values(t.numbers).some((n) => (m.match(NUMBER) || []).includes(String(n))))
          : [];
    return [
      `Build this: ${t.text}`,
      '',
      ...(seen.length
        ? [
            'What people tapped as right:',
            ...seen.map(
              (p) =>
                `- ${p.text} -> ${p.say} (${p.by.name}${p.why ? `, because: ${p.why}` : ''})${
                  p.then
                    ? ` As values: ${Object.entries(p.then)
                        .map(([k, v]) => `${k} = ${v}`)
                        .join(', ')}`
                    : ''
                }`,
            ),
          ]
        : ['Nobody had to choose anything: there is one way to build it.']),
      ...(t.ruleOk && r
        ? [
            '',
            `The rule, confirmed by ${t.ruleOk.by.name}. The first line that fits a case counts:`,
            ...r.rules.map(
              (x) =>
                `- ${x.if.length ? `If ${x.if.map(([k, o, v]) => `${k} ${o} ${v}`).join(' and ')}` : 'Otherwise'}: ${Object.entries(
                  x.then,
                )
                  .map(([k, v]) => `${k} = ${v}`)
                  .join(', ')}. ${x.means}`,
            ),
          ]
        : rules.length
          ? ['', 'Also settled:', ...rules.map((m) => `- ${m}`)]
          : []),
      '',
      t.taps.some((p) => p.sealed)
        ? 'One more example is sealed. You can’t see it, and your work is checked against it. Where the request leaves something open, say what you chose.'
        : 'Where the request leaves something open, say what you chose.',
      '',
      `Write the rule as one small JavaScript function and send back its code: function build(x) { … return { ${Object.keys(
        T.results,
      )
        .map((k) => `${k}: …`)
        .join(', ')} }; }`,
      'x holds the inputs below. Use only sums, comparisons and choices, nothing from outside the function. Write the general rule you would really ship, never a check for one example. The app runs it on every case below and on many more.',
      'If the work already lives in a bigger program, run it on every case instead and send back what it did, as JSON: {"<case>": {' +
        Object.keys(T.results)
          .map((k) => `"${k}": …`)
          .join(', ') +
        '}, …}',
      '',
      'Cases:',
      ...T.situations.map(
        (s) =>
          `- ${s.id}: ${s.text} (${Object.entries(s.facts)
            .map(([k, v]) => `${k} = ${v}`)
            .join(', ')})`,
      ),
      '',
      'Inputs:',
      ...Object.entries(T.facts).map(([k, v]) => `- ${k}: ${v}`),
      '',
      'Values you can use:',
      ...Object.entries(allowed).map(([k, v]) => `- ${k} (${T.results[k]}): ${v.join(', ')}`),
      '',
      `Version ${t.version} of this brief.`,
    ].join('\n');
  }

  const addTap = (t, s, w, who, extra = {}) => {
    t.taps.push({
      id: uid(),
      sid: s.id,
      text: s.text,
      facts: s.facts,
      then: w?.then ?? null,
      say: w?.say,
      by: who,
      at: at(),
      ...extra,
    });
    t.version++;
    t.waiting = null;
    t.focus = null;
  };

  return {
    async home() {
      const list = await all(),
        dec = decided(list);
      return {
        me,
        tickets: await Promise.all(
          list
            .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || (b.at || '').localeCompare(a.at || ''))
            .map(async (t) => {
              const v = await view(t, list);
              return {
                id: t.id,
                key: t.key,
                label: t.label,
                sample: !!t.sample,
                team: t.team,
                text: t.text,
                author: t.author,
                stage: v.stage,
                asks: v.stage === 'passed' && !!t.builds.at(-1).hunt?.found && !t.builds.at(-1).hunt.zero,
                taps: t.taps.length,
                waiting: t.waiting,
                change: t.change,
                against: v.against?.length || 0,
                stale: !!v.builds?.at(-1)?.stale,
              };
            }),
        ),
        decisions: dec.sort((a, b) => b.at.localeCompare(a.at)),
      };
    },
    open: async ({ id }) => view(await get(id)),
    async fromIssue({ key }) {
      const k = cut(key, 40).toUpperCase();
      need(/^[A-Z][A-Z0-9_]+-\d+$/.test(k), 'That doesn’t look like a ticket number, such as GYM-12.');
      const old = (await store.list(PRE)).find((t) => t.key === k);
      const i = await jira.issue(k);
      need(i, `Jira didn’t show me ${k}. Check the number, or whether you can open it yourself.`);
      if (old) {
        if (old.text !== i.text && !old.taps.length) {
          old.text = i.text;
          old.table = null;
          old.newText = null;
          await save(old);
        } else if (old.taps.length && (old.newText || old.text) !== i.text) {
          old.newText = i.text;
          await save(old);
        }
        return view(old);
      }
      return view(
        await save({
          id: k,
          key: k,
          text: i.text,
          author: i.author || me,
          people: i.people || [],
          table: null,
          taps: [],
          numbers: {},
          version: 1,
          builds: [],
        }),
      );
    },
    tap: ({ id, rev, sid, way, as }) =>
      edit(id, rev, (t) => {
        const d = derive(t);
        need(d.stage === 'tap' && d.q.s.id === sid, 'That question has already been answered.');
        const w = d.q.ways.find((x) => x.key === way);
        need(w, 'Pick one of the versions.');
        addTap(t, d.q.s, w, actor(t, as));
      }),
    seal: ({ id, rev, sid, way, as }) =>
      edit(id, rev, (t) => {
        const d = derive(t);
        need(d.stage === 'seal' && d.q.s.id === sid, 'That’s already sealed.');
        const w = d.q.ways.find((x) => x.key === way);
        need(w, 'Pick what should happen.');
        addTap(t, d.q.s, w, actor(t, as), { sealed: true });
      }),
    words: ({ id, rev, sid, words, as }) =>
      edit(id, rev, (t) => {
        const d = derive(t),
          w = cut(words, 200);
        need(['tap', 'seal'].includes(d.stage) && d.q.s.id === sid, 'That question has already been answered.');
        need(w.length > 2, 'Write what should happen.');
        addTap(t, d.q.s, { then: null, say: w }, actor(t, as), { own: true });
        if (d.stage === 'seal') t.nothingToSeal = true;
      }),
    // You make up the case yourself. It becomes the next question, and later part of the check.
    ownCase: ({ id, rev, facts }) =>
      edit(id, rev, (t) => {
        const d = derive(t),
          T = t.table,
          mine = T?.situations.filter((s) => isOwn(s.id)) || [];
        need(d.stage === 'tap', 'That question has already been answered.');
        need(mine.length < 3, 'Three cases of your own is the most for one request.');
        const f = {};
        for (const k of Object.keys(T.facts)) {
          const seen = T.situations.map((s) => s.facts[k]),
            v = facts?.[k];
          if (typeof seen[0] === 'number') {
            need(typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e6, 'Use a number.');
          } else need(seen.includes(v), 'Pick one of the choices.');
          f[k] = v;
        }
        need(
          waysFor(d.rest, { facts: f }).length > 1,
          'Every version does the same thing in that case, so it wouldn’t settle anything.',
        );
        const s = { id: `own${mine.length + 1}`, text: inWords(T, f), facts: f };
        T.situations.push(s);
        t.focus = s.id;
      }),
    // The versions had to make up numbers the request never gave. Someone says they're right, so the builder can be told. The sealed answer stays sealed.
    settle: ({ id, rev, as }) =>
      edit(id, rev, (t) => {
        const d = derive(t),
          g = unsettled(t, d.chosen);
        need(['build', 'failed'].includes(d.stage) && g.length, 'There’s no guess left to settle.');
        for (const x of g) t.numbers[x.from] = x.now;
        t.version++;
        t.history = [...(t.history || []), { settled: actor(t, as), to: g.map((x) => x.now).join(' and '), at: at() }];
      }),
    // Someone reads the whole rule in plain words and says it's right, numbers included. The builder gets it, and the sealed answer stays sealed.
    ruleRight: ({ id, rev, as }) =>
      edit(id, rev, (t) => {
        const d = derive(t),
          who = actor(t, as);
        need(d.chosen && !t.ruleOk && ['build', 'failed'].includes(d.stage), 'There’s no rule to confirm here.');
        for (const x of unsettled(t, d.chosen)) t.numbers[x.from] = x.now;
        t.ruleOk = { by: who, at: at() };
        t.version++;
        t.history = [...(t.history || []), { rule: who, at: at() }];
      }),
    // The reason behind an answer, in the person's own words. It never changes what the check does.
    because: ({ id, rev, tap, why, as }) =>
      edit(id, rev, (t) => {
        const p = t.taps.find((x) => x.id === tap),
          who = actor(t, as),
          w = cut(why, 200);
        need(p && !p.sealed, 'That answer isn’t here.');
        need(t.sample || p.by.id === who.id, `Only ${p.by.name} can say why.`);
        need(w.length > 2, 'Write a few words.');
        p.why = w;
      }),
    async took({ id, as }) {
      const t = await get(id),
        who = actor(t, as);
      need(['build', 'failed', 'passed'].includes(derive(t).stage), 'There’s no brief to take yet.');
      await took(t, who.name, who.id);
      return view(t);
    },
    ask: ({ id, rev, to }) =>
      edit(id, rev, (t) => {
        const p = t.people.find((x) => x.id === to);
        need(p, 'Pick someone from this ticket.');
        t.waiting = { to: p, by: me, at: at() };
      }),
    unask: ({ id, rev }) =>
      edit(id, rev, (t) => {
        t.waiting = null;
      }),
    // Someone changes a number. Only people whose own tap would turn out differently are asked again.
    number: ({ id, rev, from, to, as }) =>
      edit(id, rev, (t) => {
        const n = Number(to),
          who = actor(t, as),
          d = derive(t),
          r = d.chosen;
        need(r && !t.change, 'There’s nothing to change here.');
        need(Number.isFinite(n) && n >= 0 && n < 1e6, 'Use a number.');
        t.chose = r.id;
        const raw = t.table.readings.find((x) => x.id === r.id);
        need(
          guesses(raw, t.text).some((g) => g.from === Number(from)),
          'That number is part of the request.',
        );
        const next = { ...t.numbers, [from]: n },
          after = withNumbers(raw, next),
          broken = t.taps
            .filter((p) => p.then && !p.except)
            .map((p) => ({ p, x: play(after, { facts: p.facts }) }))
            .filter(({ p, x }) => x.key !== keyOfTap(p))
            .map(({ p, x }) => ({ tap: p.id, text: p.text, by: p.by, was: p.say, now: x.say, then: x.then }));
        const others = [...new Map(broken.filter((b) => b.by.id !== who.id).map((b) => [b.by.id, b.by])).values()],
          c = {
            from: Number(from),
            was: t.numbers[from] ?? Number(from),
            to: n,
            by: who,
            at: at(),
            broken,
            asks: others,
            said: [],
            next,
          };
        if (others.length) t.change = c;
        else applyChange(t, c);
      }),
    reply: ({ id, rev, yes, as }) =>
      edit(id, rev, (t) => {
        const c = t.change,
          who = actor(t, as);
        need(c && c.asks.some((p) => p.id === who.id), 'Nobody is asking you about this.');
        if (!yes) {
          t.change = null;
          t.history = [...(t.history || []), { no: who, was: c.was, to: c.to, at: at() }];
          return;
        }
        c.said.push(who.id);
        if (c.asks.every((p) => c.said.includes(p.id))) {
          applyChange(t, c);
          t.change = null;
        }
      }),
    cancelChange: ({ id, rev }) =>
      edit(id, rev, (t) => {
        need(
          t.change && (t.sample || t.change.by.id === me.id),
          'Only the person who suggested this can take it back.',
        );
        t.change = null;
      }),
    handIn: ({ id, rev, version, outcomes, by }) => edit(id, rev, (t) => handIn(t, version, work(outcomes), by)),
    sampleBuild: ({ id, rev, plain }) =>
      edit(id, rev, (t) => {
        need(t.sample, 'Saved builds only exist for the samples.');
        const r = derive(t).chosen,
          set = samples.builds[t.id],
          k = savedTry(t, r),
          saved = plain ? set?.plain : k && set[r.id][k];
        need(saved, 'There’s no saved build for these answers. Copy the brief to an AI instead.');
        handIn(
          t,
          t.version,
          { code: saved.code, tests: plain ? null : samples.tests?.(t.id, r.id, k) },
          plain ? 'Claude Sonnet 5.6, from the request alone' : 'Claude Sonnet 5.6',
        );
        if (!plain) t.builds.at(-1).saved = k;
      }),
    // The app found a case where the code and the chosen version part ways, and a person says which one they meant. The same code is then checked again.
    found: ({ id, rev, pick, as }) =>
      edit(id, rev, (t) => {
        const b = t.builds.at(-1),
          f = b?.hunt?.found,
          who = actor(t, as);
        need(f && b.version === t.version, 'That question has already been answered.');
        need(['mine', 'code', 'never'].includes(pick), 'Pick one of the two.');
        if (pick === 'never') (t.never ??= []).push({ rule: f.rule, key: keyOfTap({ then: f.got }) });
        else {
          const all = t.table.situations;
          let s = f.changed.length ? null : all.find((x) => x.id === f.like);
          if (!s) {
            s = { id: `hunt${all.filter((x) => isFound(x.id)).length + 1}`, text: f.text, facts: f.facts };
            all.push(s);
          }
          const mine = pick === 'mine';
          need(mine || f.complete, 'The code gives no full answer there.');
          t.taps.push({
            id: uid(),
            sid: s.id,
            text: s.text,
            facts: s.facts,
            then: mine ? f.then : f.got,
            say: mine ? f.say : f.did,
            by: who,
            at: at(),
            hunted: true,
            ...(mine ? {} : { except: true }),
          });
          if (mine) t.version++;
          else (t.okay ??= []).push({ rule: f.rule, key: keyOfTap({ then: f.got }) });
        }
        b.version = t.version;
        const w = tryOut(t, b.code);
        b.verdict = check(t.taps, w.o);
        lookFurther(t, b, w.p);
      }),
    // Differences someone set aside can always be looked at again.
    lookAgain: ({ id, rev }) =>
      edit(id, rev, (t) => {
        const b = t.builds.at(-1);
        need(b?.code && b.version === t.version && b.hunt?.skipped, 'There’s nothing more to look at.');
        t.never = [];
        t.okay = [];
        lookFurther(t, b, tryOut(t, b.code).p);
      }),
    // The builder failed the hidden case, so it gets to see it. A new case can be sealed for the next try.
    unseal: ({ id, rev }) =>
      edit(id, rev, (t) => {
        const p = t.taps.find((x) => x.sealed);
        need(p && derive(t).stage === 'failed', 'Nothing to open yet.');
        delete p.sealed;
        p.wasSealed = true;
        t.version++;
        t.history = [...(t.history || []), { opened: me, at: at() }];
        if (!t.table.situations.some((s) => !t.taps.some((q) => q.sid === s.id))) t.nothingToSeal = true;
      }),
    // The program compares, but the person who tapped has the last word.
    fine: ({ id, rev, tap, as }) =>
      edit(id, rev, (t) => {
        const b = t.builds.at(-1),
          p = t.taps.find((x) => x.id === tap),
          row = b?.verdict.rows.find((x) => x.tap === tap),
          who = actor(t, as);
        need(p && row?.ok === false && row.got, 'There’s nothing to accept here.');
        need(p.by.id === who.id || t.sample, `Only ${p.by.name} can say that.`);
        p.also = [...(p.also || []), row.got];
        b.verdict = check(t.taps, Object.fromEntries(b.verdict.rows.map((x) => [x.sid, x.got])));
        if (b.code) lookFurther(t, b, tryOut(t, b.code).p);
      }),
    restart: ({ id, rev }) =>
      edit(id, rev, (t) => {
        if (t.newText && t.newText !== t.text) Object.assign(t, { text: t.newText, table: null });
        t.newText = null;
        Object.assign(t, {
          taps: [],
          numbers: {},
          chose: null,
          builds: [],
          version: t.version + 1,
          change: null,
          waiting: null,
          nothingToSeal: false,
          focus: null,
          history: [],
          okay: [],
          never: [],
          ruleOk: null,
          wrote: [],
        });
        if (t.table?.situations) t.table.situations = t.table.situations.filter((s) => !isOwn(s.id) && !isFound(s.id));
      }),
    async loadSamples() {
      const fresh = samples.make({ me, now }),
        keep = new Set(fresh.map((t) => t.id));
      await Promise.all(
        (await store.list(PRE)).filter((t) => t.sample && !keep.has(t.id)).map((t) => store.del(PRE + t.id)),
      );
      await Promise.all(fresh.map((t) => store.del('took:' + t.id)));
      await Promise.all(fresh.map((t, i) => save({ ...t, order: i, sample: true })));
      return this.home();
    },
    async clearSamples() {
      await Promise.all(
        (await store.list(PRE))
          .filter((t) => t.sample)
          .flatMap((t) => [store.del(PRE + t.id), store.del('took:' + t.id)]),
      );
      return this.home();
    },

    // ---- What an AI agent can do. None of these ever returns a sealed example.
    async agentRequest({ key }) {
      const v = await this.fromIssue({ key }),
        t = await get(v.id),
        list = await all(),
        dec = decided(list, t).filter((p) => p.then && !p.sealed),
        known = {};
      for (const o of list)
        if (o.table?.can_play && o.id !== t.id && !o.sample)
          for (const [k, m] of Object.entries({ ...o.table.facts, ...o.table.results })) known[k] ??= m;
      return {
        ticket: t.key,
        request: t.text,
        ...(t.taps.some((p) => !p.then) || t.wrote?.length
          ? {
              nobody_meant_the_earlier_versions: [...(t.wrote || []), ...t.taps.filter((p) => !p.then)].map(
                (p) => `In this case: ${p.text} They wrote: ${p.say}`,
              ),
              now: 'Write new versions. At least one has to do exactly what they wrote, and every version has to agree with tapped_so_far.',
            }
          : {}),
        tapped_so_far: t.taps
          .filter((p) => !p.sealed && p.then)
          .map((p) => `${p.text} -> ${p.say}${p.why ? ` (because: ${p.why})` : ''}`),
        names_already_used: known,
        said_on_other_requests: dec.slice(0, 20).map((p) => `${p.key}: ${p.text} -> ${p.say} (${p.by.name})`),
        how_to_write_versions: FORMAT,
      };
    },
    async agentSave({ key, versions }) {
      const v = await this.fromIssue({ key }),
        t = await get(v.id);
      let T;
      try {
        T = typeof versions === 'string' ? JSON.parse(inside(versions, '{', '}')) : versions;
      } catch {
        return {
          saved: false,
          fix: ['That isn’t valid JSON. Send one object and nothing else.'],
          how_to_write_versions: FORMAT,
        };
      }
      const bad = shape(T);
      if (bad.length) return { saved: false, fix: bad, how_to_write_versions: FORMAT };
      T = onlyKnown(T);
      if (JSON.stringify(T).length > 60000)
        return { saved: false, fix: ['That’s too long. Use fewer situations and shorter texts.'] };
      const words = t.taps.filter((p) => !p.then),
        firm = words.length ? t.taps.filter((p) => p.then && !p.sealed && !p.except) : [];
      if (!words.length && t.taps.some((p) => p.then))
        return {
          saved: false,
          fix: ['People have already tapped answers on this ticket, so its versions can’t be replaced.'],
        };
      let dropped = [];
      if (T.can_play !== false) {
        T.can_play = true;
        const h = honest(T, t.text);
        if (!h.kept.length) return { saved: false, fix: h.dropped.map((x) => `Reading ${x.id}: ${x.why}`) };
        T.readings = h.kept;
        dropped = h.dropped;
        showNumbers(T);
      }
      // Answers people already tapped stay, so every new version has to give them.
      if (firm.length) {
        if (T.can_play === false)
          return {
            saved: false,
            fix: ['People already answered on this ticket, so it does have something to choose.'],
          };
        const off = firm.filter(
          (p) =>
            !Object.keys(p.facts).every((k) => k in T.facts) ||
            !Object.keys(T.facts).every((k) => k in p.facts) ||
            T.readings.some((x) => play(x, { facts: p.facts })?.key !== keyOfTap(p)),
        );
        if (off.length)
          return {
            saved: false,
            fix: off.map(
              (p) =>
                `Every version has to give ${JSON.stringify(p.then)} when the facts are ${JSON.stringify(p.facts)}, because that is what ${p.by.name} answered. Use exactly these fact and result names.`,
            ),
          };
        for (const [i, p] of firm.entries()) {
          const s = T.situations.find((x) => JSON.stringify(x.facts) === JSON.stringify(p.facts));
          if (s) p.sid = s.id;
          else {
            p.sid = `kept${i + 1}`;
            T.situations.push({ id: p.sid, text: p.text, facts: p.facts });
          }
        }
      }
      Object.assign(t, {
        table: T,
        dropped,
        taps: firm,
        wrote: [...(t.wrote || []), ...words.map((p) => ({ text: p.text, say: p.say, by: p.by, at: p.at }))].slice(-5),
        builds: [],
        numbers: {},
        chose: null,
        focus: null,
        history: [],
        okay: [],
        never: [],
        ruleOk: null,
        nothingToSeal: false,
        version: t.version + (words.length ? 1 : 0),
      });
      const d = derive(await save(t));
      return {
        saved: true,
        thrown_out: dropped.map((x) => `${x.name || x.id}: ${x.why}`),
        next: T.can_play
          ? d.stage === 'tap'
            ? 'The versions are on the ticket. The person can press the button there and tap the one they meant.'
            : 'There is only one way to build this, so there is nothing to choose.'
          : 'Saved. This request has nothing to choose.',
      };
    },
    async agentBrief({ key }) {
      const id = cut(key, 40).toUpperCase(),
        none =
          'No versions have been written yet. Call get-request, write them the way it describes, and send them with save-versions. Then a person taps the one they meant.';
      // A ticket nobody has opened in the app yet isn't gone. It only has no versions.
      if (!(await store.get(PRE + id)) && (await jira.visible([id])).has(id)) return { ready: false, why: none };
      const t = await get(id),
        d = derive(t);
      if (t.newText && t.newText !== t.text)
        return {
          ready: false,
          why: 'The ticket was edited after people answered. Someone has to look at it in the app first.',
        };
      if (!['build', 'failed', 'passed'].includes(d.stage))
        return {
          ready: false,
          why: {
            versions: none,
            tap: 'Someone still has to tap the version they meant.',
            seal: 'One last yes or no is missing.',
            change: 'A change is waiting for an answer.',
            cannot: 'This request has nothing to choose, so there is nothing to check.',
          }[d.stage],
        };
      const before = ((await store.get('took:' + t.id)) || []).find((x) => x.id === 'agent ' + me.id),
        changed =
          before && before.version < t.version ? (await outdated(t)).find((x) => x.id === before.id)?.since : null;
      await took(t, `An AI for ${me.name}`, 'agent ' + me.id);
      return {
        ready: true,
        version: t.version,
        brief: brief(t),
        ...(changed
          ? { changed_since_you_last_read_it: changed.length ? changed : ['The answers were given again.'] }
          : {}),
      };
    },
    async agentHandIn({ key, version, code, outcomes, tests, builder }) {
      const t = await get(cut(key, 40).toUpperCase());
      if (Number(version) !== t.version)
        return {
          received: false,
          fix: `The brief is now version ${t.version}. Get it again and check your work against it.`,
        };
      let own = null;
      try {
        own = typeof tests === 'string' ? JSON.parse(inside(tests, '[', ']')) : tests;
      } catch {
        /* its tests are extra, so a broken list never stops the work */
      }
      try {
        handIn(t, t.version, { ...work(code || outcomes), tests: own }, cut(builder, 40) || 'An AI agent');
      } catch (e) {
        if (e instanceof Oops) return { received: false, fix: e.message };
        throw e;
      }
      const b = t.builds.at(-1),
        open = b.verdict.rows.filter((r) => !r.sealed),
        hidden = b.verdict.rows.some((r) => r.sealed),
        ready = open.every((r) => r.ok !== false),
        tell = hidden && ready && t.told !== t.version;
      if (tell) t.told = t.version;
      try {
        await save(t);
      } catch (e) {
        if (e instanceof Oops)
          return {
            received: false,
            fix: 'Somebody changed this ticket at the same moment. Get the brief again and check your work against it.',
          };
        throw e;
      }
      return {
        received: true,
        checked: b.code
          ? 'The app ran the code itself.'
          : 'The app compared the results that were sent. It didn’t run anything.',
        visible_examples: open.map((r) => ({ case: r.sid, passed: r.ok })),
        sealed_example: !hidden
          ? 'none'
          : tell
            ? b.verdict.failedSealed
              ? 'failed'
              : 'passed'
            : ready
              ? 'You were already told once for this version of the brief. The person can see the result on the ticket.'
              : 'Not told until the visible examples are right.',
        // The same words whatever the search found, so an AI can't use them to feel its way to the answer.
        ...(ready && b.code
          ? {
              not_finished_yet:
                'The app is also running this code on many more cases, and only shows people what it finds. The work isn’t finished until a person has looked at the ticket.',
            }
          : {}),
        ...(ready && b.code
          ? { keep_as_tests: asTests({ key: t.key, text: t.text, answers: t.taps.filter((p) => !p.sealed) }) }
          : {}),
      };
    },
    async agentWhy({ words }) {
      const ask = cut(words, 200)
          .toLowerCase()
          .split(/\W+/)
          .filter((w) => w.length > 2),
        dec = decided(await all()).filter((p) => !p.sealed);
      const hit = dec
        .map((p) => ({
          p,
          n: ask.filter((w) => `${p.request} ${p.text} ${p.say}`.toLowerCase().includes(w.replace(/(ing|ed|s)$/, '')))
            .length,
        }))
        .filter((x) => x.n || !ask.length)
        .sort((a, b) => a.p.sample - b.p.sample || b.n - a.n)
        .slice(0, 8);
      return {
        found: hit.map(({ p }) => ({
          ticket: p.key,
          request: p.request,
          case: p.text,
          decided: p.say,
          by: p.by.name,
          on: p.at.slice(0, 10),
          in_their_own_words: !!p.own,
          reason: p.why || 'No reason was written down.',
          ...(p.sample ? { note: 'From the made-up sample team, not real work.' } : {}),
        })),
      };
    },
    // Reads open tickets as the signed-in person, so an agent can say which ones could be read more than one way.
    async agentOpenTickets({ project }) {
      const p = cut(project, 20).toUpperCase();
      if (p && !/^[A-Z][A-Z0-9_]+$/.test(p)) return { problem: 'That doesn’t look like a project key, such as GYM.' };
      const seen = new Map((await all()).filter((t) => t.key).map((t) => [t.key, derive(t).stage])),
        found = await jira.open(p);
      return {
        read: found.length,
        tickets: found.map((i) => ({
          ...i,
          in_this_app: seen.has(i.ticket)
            ? {
                versions: 'opened, no versions yet',
                cannot: 'nothing to choose',
                tap: 'waiting for a person to tap',
                seal: 'waiting for a sealed answer',
                change: 'a change is waiting for an answer',
                build: 'ready to build',
                failed: 'built and checked',
                passed: 'built and checked',
              }[seen.get(i.ticket)]
            : 'no',
        })),
      };
    },
  };

  function onlyKnown(T) {
    return {
      can_play: T.can_play !== false,
      ...(T.can_play === false
        ? { why_not: T.why_not }
        : {
            actor: cut(T.actor, 60),
            action: T.action,
            facts: T.facts,
            results: T.results,
            situations: T.situations.map((s) => ({
              id: s.id,
              text: s.text,
              facts: Object.fromEntries(Object.keys(T.facts).map((k) => [k, s.facts[k]])),
            })),
            readings: T.readings.map((r) => ({
              id: r.id,
              name: cut(r.name, 80),
              rules: r.rules.map((x) => ({ if: x.if, then: x.then, say: x.say, means: x.means })),
            })),
            lines: (Array.isArray(T.lines) ? T.lines : [])
              .slice(0, 12)
              .filter((l) => l && typeof l === 'object')
              .map((l) => ({ quote: cut(l.quote, 400), check: l.check })),
          }),
    };
  }
  function applyChange(t, c) {
    t.numbers = c.next;
    t.ruleOk = null;
    for (const b of c.broken) {
      const p = t.taps.find((x) => x.id === b.tap);
      if (p)
        Object.assign(p, {
          also: [],
          first: p.first || p.say,
          was: p.say,
          then: b.then,
          say: b.now,
          changed: { by: c.by, at: at() },
        });
    }
    t.version++;
    t.history = [...(t.history || []), { was: c.was, to: c.to, by: c.by, at: at(), asked: c.asks }];
  }
  // A builder sends code, which the app runs, or the results of a program that lives elsewhere.
  function work(w) {
    if (w && typeof w === 'object' && !Array.isArray(w)) return { results: w };
    const s = String(w ?? '');
    if (/=>|\bfunction\b/.test(s)) return { code: s };
    try {
      return { results: JSON.parse(inside(s, '{', '}')) };
    } catch {
      throw new Oops('Send the code of one JavaScript function, or the JSON the brief describes.');
    }
  }
  function tidyUp(t, o) {
    return Object.fromEntries(
      Object.keys(t.table.results)
        .filter((k) => k in o)
        .map((k) => [k, typeof o[k] === 'string' ? cut(o[k], 60) : o[k]]),
    );
  }
  function tryOut(t, code) {
    try {
      const p = load(code),
        o = {};
      let broke;
      for (const s of t.table.situations)
        try {
          o[s.id] = tidyUp(t, p.run(s.facts));
        } catch (e) {
          broke = e;
        }
      if (broke && !Object.keys(o).length) throw broke;
      return { p: { ...p, run: (f) => tidyUp(t, p.run(f)) }, o };
    } catch (e) {
      if (e instanceof Refused) throw new Oops(e.message);
      throw e;
    }
  }
  // The tests the AI wrote for its own code. When it misread the request, its tests usually expect the same mistake, so they pass. Only people get to see this, never the AI.
  function theirTests(t, p, list) {
    const T = t.table,
      names = Object.keys(T.facts),
      r = derive(t).chosen,
      plain = (x) => ['string', 'number', 'boolean'].includes(typeof x),
      good = (Array.isArray(list) ? list : [])
        .slice(0, 12)
        .filter(
          (q) =>
            q?.x &&
            q.expect &&
            names.every((k) => plain(q.x[k])) &&
            Object.keys(T.results).every((k) => plain(q.expect[k])),
        );
    if (!good.length) return null;
    const rows = good.map((q) => {
        const facts = Object.fromEntries(names.map((k) => [k, q.x[k]])),
          expect = tidyUp(t, q.expect),
          want = r && !Object.values(facts).includes(0) ? play(r, { facts }) : null;
        let got = {};
        try {
          got = p.run(facts);
        } catch {
          /* no answer */
        }
        return { facts, expect, passed: same(expect, got), want: want && !same(want.then, expect) ? want : null };
      }),
      bad = rows.filter((x) => x.want),
      one = bad.find((x) => x.passed) || bad[0];
    return {
      total: rows.length,
      passed: rows.filter((x) => x.passed).length,
      against: bad.length,
      example: one
        ? {
            text: inWords(T, one.facts),
            says: describe(T, derive(t).versions, { facts: one.facts }, one.expect),
            meant: one.want.say,
          }
        : null,
    };
  }
  // Work that passed every answer is tried on many more cases. If it parts ways with the version people chose, someone is asked about the nearest one. Nobody is asked twice about the same difference.
  function lookFurther(t, b, p) {
    delete b.hunt;
    const T = t.table,
      r = derive(t).chosen;
    if (!r || !b.verdict.pass || b.version !== t.version) return;
    const eq = (x, y) => JSON.stringify(x) === JSON.stringify(y),
      h = hunt(
        T,
        r,
        p.run,
        p.numbers,
        (f) =>
          [...(t.okay || []), ...(t.never || [])].some(
            (x) => x.rule === f.rule && x.key === keyOfTap({ then: f.got }),
          ) ||
          t.taps.some(
            (q) => (q.also?.some((a) => same(a, f.got)) || (q.except && same(q.then, f.got))) && eq(q.facts, f.facts),
          ),
      );
    b.hunt = { tried: h.tried, differ: h.differ, skipped: h.skipped, zero: h.zero, every: h.every, found: null };
    const f = h.found;
    if (!f || T.situations.filter((s) => isFound(s.id)).length >= 8) return;
    const s = T.situations.find((x) => x.id === f.like),
      change = f.changed.map((k) => ({
        name: factName(T.facts[k]),
        was: s.facts[k],
        now: f.facts[k],
      })),
      says = (c) =>
        c.now === true
          ? `This time ${c.name}.`
          : c.now === false
            ? `This time it’s not true that ${c.name}.`
            : `But ${c.name}: ${c.now}, not ${c.was}.`;
    b.hunt.found = {
      ...f,
      base: s.text,
      change,
      text: [s.text.replace(/[^.!?]$/, '$&.'), ...change.map(says)].join(' '),
      did: describe(T, derive(t).versions, { facts: f.facts }, f.got),
      complete: Object.keys(T.results).every((k) => k in f.got),
    };
  }
  function handIn(t, version, w, by) {
    need(t.table?.can_play, 'There’s nothing to check yet.');
    const ran = w.code ? tryOut(t, w.code) : null,
      from = ran ? ran.o : w.results;
    need(
      from && typeof from === 'object' && !Array.isArray(from),
      'Send the code of one JavaScript function, or the JSON the brief describes.',
    );
    const clean = {};
    for (const s of t.table.situations)
      if (from[s.id] && typeof from[s.id] === 'object') clean[s.id] = tidyUp(t, from[s.id]);
    need(Object.keys(clean).length, 'None of those results match a case on this ticket.');
    const v = Number.isFinite(Number(version)) && version != null ? Number(version) : t.version;
    t.builds = [
      ...t.builds,
      {
        id: uid(),
        by: cut(by, 80) || 'A builder',
        at: at(),
        version: v,
        verdict: check(t.taps, clean),
        ...(ran ? { code: ran.p.code, own: theirTests(t, ran.p, w.tests) } : {}),
      },
    ].slice(-8);
    if (ran) lookFurther(t, t.builds.at(-1), ran.p);
  }
}
