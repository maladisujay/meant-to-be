// The rules of the game. No AI and no Forge in here: the same taps always give the same answer.
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const OPS = new Map([
  ['=', (a, b) => a === b],
  ['!=', (a, b) => a !== b],
  ['<', (a, b) => a < b],
  ['<=', (a, b) => a <= b],
  ['>', (a, b) => a > b],
  ['>=', (a, b) => a >= b],
]);
const fits = (conds, v) => (conds || []).every(([k, op, x]) => own(v, k) && OPS.has(op) && OPS.get(op)(v[k], x));
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (own(v, k) ? v[k] : m));
const keyOf = (then) =>
  JSON.stringify(
    Object.keys(then)
      .sort()
      .map((k) => [k, then[k]]),
  );

export function play(reading, situation) {
  const f = situation.facts,
    r = reading.rules.find((x) => fits(x.if, f));
  if (!r) return null;
  const then = Object.fromEntries(
    Object.entries(r.then).map(([k, x]) => [
      k,
      typeof x === 'string' && /^\{\w+\}$/.test(x) && own(f, x.slice(1, -1)) ? f[x.slice(1, -1)] : x,
    ]),
  );
  const v = { ...f, ...then };
  return { then, say: fill(r.say, v), means: fill(r.means, v), key: keyOf(then) };
}

const few = (e) => {
  const all = [...new Set(e)];
  return all.length > 8 ? [...all.slice(0, 8), `And ${all.length - 8} more like these.`] : all;
};
// Checks the shape of what an AI wrote before anything is saved. Returns plain sentences the AI can act on.
export function shape(t) {
  const e = [],
    str = (x, n) => typeof x === 'string' && x.trim().length > 0 && x.length <= n,
    plain = (x) => ['string', 'number', 'boolean'].includes(typeof x) && String(x).length <= 60;
  if (!t || typeof t !== 'object') return ['Send one JSON object.'];
  if (t.can_play === false) return str(t.why_not, 300) ? [] : ['Say why_not in one sentence.'];
  if (!str(t.action, 40)) e.push('action must be 1 to 4 words.');
  for (const what of ['facts', 'results'])
    if (!t[what] || typeof t[what] !== 'object' || Array.isArray(t[what]) || !Object.keys(t[what]).length)
      e.push(`${what} must be an object, such as {"hours_before": "full hours until the booking starts"}.`);
  if (!Array.isArray(t.situations) || t.situations.length < 2 || t.situations.length > 8)
    e.push('Give 2 to 8 situations.');
  if (!Array.isArray(t.readings) || t.readings.length < 1 || t.readings.length > 5) e.push('Give 1 to 5 readings.');
  for (const [what, o] of [
    ['facts', t.facts],
    ['results', t.results],
  ])
    for (const k of Object.keys(Array.isArray(o) ? {} : o || {}))
      if (!/^[A-Za-z_]\w{0,39}$/.test(k))
        e.push(`The name ${k.slice(0, 40)} in ${what} must be one short word, such as hours_before.`);
      else if (!str(o[k], 300)) e.push(`${k} in ${what} needs a short text that says what it means.`);
  if ([t.situations, t.readings].some((l) => Array.isArray(l) && l.some((x) => !x || typeof x !== 'object')))
    e.push('Every situation and every reading must be an object.');
  if (e.length) return few(e);
  const facts = Object.keys(t.facts),
    results = Object.keys(t.results),
    ids = new Set();
  for (const s of t.situations) {
    if (!str(s.id, 12) || ids.has(s.id))
      e.push('Every situation needs its own "id" of at most 12 letters, such as s1.');
    ids.add(s.id);
    if (!str(s.text, 220)) e.push(`Situation ${s.id} needs a short text.`);
    for (const f of facts)
      if (!s.facts || !own(s.facts, f) || !plain(s.facts[f])) e.push(`Situation ${s.id} has no value for ${f}.`);
  }
  const rid = new Set();
  for (const r of t.readings) {
    if (!str(r.id, 12) || rid.has(r.id)) e.push('Every reading needs its own "id" of at most 12 letters, such as A.');
    rid.add(r.id);
    if (!Array.isArray(r.rules) || !r.rules.length || r.rules.length > 12) {
      e.push(`Reading ${r.id} needs 1 to 12 rules.`);
      continue;
    }
    for (const x of r.rules) {
      if (!x || typeof x !== 'object') {
        e.push(`Reading ${r.id} has an empty rule.`);
        continue;
      }
      if (
        !Array.isArray(x.if) ||
        x.if.some((c) => !Array.isArray(c) || c.length !== 3 || !facts.includes(c[0]) || !OPS.has(c[1]) || !plain(c[2]))
      )
        e.push(
          `Reading ${r.id} has a condition that can't be read. Every rule needs "if" with a list of [fact, sign, value], such as "if": [["${facts[0]}", "<", 24]].`,
        );
      if (
        !x.then ||
        results.some((k) => !own(x.then, k) || !plain(x.then[k])) ||
        Object.keys(x.then).some((k) => !results.includes(k))
      )
        e.push(`Every rule in reading ${r.id} must set exactly these results in "then": ${results.join(', ')}.`);
      if (!str(x.say, 140) || !str(x.means, 320)) e.push(`Every rule in reading ${r.id} needs say and means.`);
    }
    if (!Array.isArray(r.rules.at(-1)?.if) || r.rules.at(-1).if.length)
      e.push(`The last rule of reading ${r.id} must have "if": [], so it fits every other case.`);
  }
  return few(e);
}

// A reading that breaks a line of the request, or can't answer a case, is thrown out.
// If every reading breaks the same line, the AI wrote that check wrongly, so the check goes and the readings stay.
export function honest(t, text) {
  const flat = (s) => String(s).toLowerCase().replace(/\s+/g, ' '),
    breaks = (l, s, x) => {
      const v = { ...s.facts, ...x.then };
      return fits(l.check.if, v) && !fits([l.check.then], v);
    };
  const lines = (Array.isArray(t.lines) ? t.lines : []).filter(
    (l) =>
      l?.quote &&
      Array.isArray(l.check?.then) &&
      l.check.then.length === 3 &&
      Array.isArray(l.check.if) &&
      l.check.if.every((c) => Array.isArray(c) && c.length === 3) &&
      flat(text).includes(flat(l.quote)) &&
      !(
        t.readings.length > 1 &&
        t.readings.every((r) =>
          t.situations.some((s) => {
            const x = play(r, s);
            return x && breaks(l, s, x);
          }),
        )
      ),
  );
  const out = t.readings.map((r) => {
    const res = t.situations.map((s) => [s, play(r, s)]);
    let why = res.some(([, x]) => !x) ? 'It has no answer for one of the cases.' : '';
    if (!why && res.some(([, x]) => /\{\w+\}/.test(x.say + x.means))) why = 'It shows an empty value.';
    if (!why)
      for (const l of lines) for (const [s, x] of res) if (breaks(l, s, x)) why = `It breaks this line: “${l.quote}”`;
    return { r, why };
  });
  return {
    kept: out.filter((x) => !x.why).map((x) => x.r),
    dropped: out.filter((x) => x.why).map((x) => ({ id: x.r.id, name: x.r.name, why: x.why })),
  };
}

export function waysFor(readings, s) {
  const g = new Map();
  for (const r of readings) {
    const x = play(r, s);
    if (!g.has(x.key)) g.set(x.key, { ...x, readings: [] });
    g.get(x.key).readings.push(r.id);
  }
  return [...g.values()];
}
// The case where the versions still in play part ways most.
export function split(t, readings, done) {
  let best = null;
  for (const s of t.situations) {
    if (done.includes(s.id)) continue;
    const ways = waysFor(readings, s);
    if (ways.length > 1 && (!best || ways.length > best.ways.length)) best = { s, ways };
  }
  return best;
}
// The case to seal: nobody has answered it, and it tests something the visible answers don't already give away.
// Next best is one like a visible answer, but close to a limit in the chosen rule. After that, a case where every version agrees.
// A case with a zero in it comes last: for someone who paid nothing, a full refund and no refund are the same thing.
export function toSeal(t, all, done, chosen) {
  const parts = (s) =>
      waysFor(all, s)
        .map((w) => w.readings.join())
        .sort()
        .join('|'),
    seen = new Set(t.situations.filter((s) => done.includes(s.id)).map(parts));
  const far = (s) =>
    Math.min(
      1,
      ...(chosen?.rules || [])
        .flatMap((x) => x.if)
        .filter((c) => typeof c[2] === 'number' && c[2])
        .map((c) => Math.abs(s.facts[c[0]] - c[2]) / Math.abs(c[2])),
    );
  let best = null;
  for (const s of t.situations) {
    if (done.includes(s.id)) continue;
    const ways = waysFor(all, s),
      rank = Object.values(s.facts).includes(0)
        ? ways.length - 40
        : ways.length === 1
          ? -20
          : seen.has(parts(s))
            ? -10 - far(s)
            : ways.length;
    if (!best || rank > best.rank) best = { s, ways, rank };
  }
  return best;
}

// A whole number or one with a decimal point, on its own.
export const NUMBER = /(?<![\d.])\d+(?:\.\d+)?(?![\d]|\.\d)/g;
// Numbers in the rules that the request never mentions are the AI's guess, so people can change them.
export function guesses(reading, text, numbers = {}) {
  const ns = [
    ...new Set(
      reading.rules
        .flatMap((x) => x.if)
        .filter((c) => typeof c[2] === 'number')
        .map((c) => c[2]),
    ),
  ];
  const says = (s, n) => (String(s).match(NUMBER) || []).includes(String(n));
  return ns
    .filter((n) => !says(text, n) && reading.rules.some((x) => says(x.means, n)))
    .map((n) => ({ from: n, now: numbers[n] ?? n, set: own(numbers, String(n)) }));
}
// An AI may write "high engagement" and mean 70 or more. People can only confirm or change a number they can see,
// so every limit in a rule is put into its sentence: "seven days" becomes "7 days", and a missing number is added at the end.
const ONES =
    'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(
      ' ',
    ),
  TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const inLetters = (n) =>
  !Number.isInteger(n) || n < 2 || n > 99
    ? null
    : n < 20
      ? ONES[n]
      : TENS[Math.floor(n / 10)] + (n % 10 ? `[- ]${ONES[n % 10]}` : '');
const LIMIT = {
  '>=': (n) => `${n} or more`,
  '>': (n) => `more than ${n}`,
  '<': (n) => `less than ${n}`,
  '<=': (n) => `${n} or less`,
  '=': (n) => `${n}`,
  '!=': (n) => `anything but ${n}`,
};
export const factName = (s) =>
  String(s)
    .replace(/ *\([^)]*\)/g, '')
    .replace(/;.*$/, '')
    .replace(/ *true or false/i, '')
    .replace(/^(true if|whether) /i, '')
    .trim();
export function showNumbers(T) {
  for (const r of T.readings) {
    const limits = r.rules.flatMap((x) => x.if.filter((c) => typeof c[2] === 'number' && c[2] >= 2).map((c) => [x, c]));
    for (const n of new Set(limits.map(([, c]) => c[2]))) {
      const word = inLetters(n);
      if (word) {
        const whole = new RegExp(`(?<![\\w-])${word}(?![\\w-])`, 'gi');
        for (const x of r.rules) x.means = x.means.replace(whole, String(n));
      }
      if (r.rules.some((x) => (x.means.match(NUMBER) || []).includes(String(n)))) continue;
      const [x, [fact, sign]] = limits.find(([, c]) => c[2] === n),
        name = factName(T.facts[fact]).replace(/,? *(from|between) \d+ (to|and) \d+/i, '');
      x.means = x.means.replace(/\s*([.!]?)\s*$/, ` (${name}: ${LIMIT[sign](n)})$1`);
    }
  }
  return T;
}
export function withNumbers(reading, numbers = {}) {
  if (!Object.keys(numbers).length) return reading;
  const say = (s) => String(s).replace(NUMBER, (n) => numbers[n] ?? n);
  return {
    ...reading,
    rules: reading.rules.map((x) => ({
      ...x,
      if: x.if.map(([f, o, v]) => [f, o, typeof v === 'number' && own(numbers, String(v)) ? numbers[v] : v]),
      means: say(x.means),
      say: say(x.say),
    })),
  };
}

const tidy = (v) => {
  if (typeof v !== 'string') return v;
  const s = v.trim().toLowerCase().replace(/[.!]$/, '');
  if (['true', 'yes'].includes(s)) return true;
  if (['false', 'no'].includes(s)) return false;
  return s !== '' && !Number.isNaN(Number(s)) ? Number(s) : s;
};
export const same = (a, b) => Object.keys(a).every((k) => b && own(b, k) && tidy(a[k]) === tidy(b[k]));

// What the builder's version did in one case, in the words of the version that behaves like it.
export function describe(t, readings, s, then) {
  for (const r of readings) {
    const x = play(r, s);
    if (x && same(x.then, then)) return x.say;
  }
  for (const r of readings)
    for (const one of r.rules) {
      const x = play({ rules: [{ ...one, if: [] }] }, s);
      if (same(x.then, then)) return x.say;
    }
  return (
    Object.entries(then || {})
      .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v === true ? 'yes' : v === false ? 'no' : v}`)
      .join(', ') || 'No answer'
  );
}

// Plays finished work against the taps. A case nobody tapped is never judged.
export function check(taps, outcomes) {
  const rows = taps.map((p) => ({
    tap: p.id,
    sid: p.sid,
    sealed: !!p.sealed,
    ok: p.then ? [p.then, ...(p.also || [])].some((x) => same(x, outcomes?.[p.sid])) : null,
    got: outcomes?.[p.sid] ?? null,
  }));
  return {
    rows,
    pass: rows.some((r) => r.ok) && rows.every((r) => r.ok !== false),
    nothing: rows.every((r) => r.ok === null),
    failedSealed: rows.some((r) => r.sealed && r.ok === false),
    failedOpen: rows.some((r) => !r.sealed && r.ok === false),
  };
}

// Everything a version might do when some details of the case are unknown.
function possible(reading, facts) {
  const out = [];
  for (const r of reading.rules) {
    const known = r.if.filter(([k]) => own(facts, k));
    if (!fits(known, facts)) continue;
    const x = play({ rules: [{ ...r, if: [] }] }, { facts });
    out.push(x);
    if (known.length === r.if.length) break;
  }
  return out;
}
// Does a version go against something a person already tapped on another request?
// Only when both are about the same things, and only when every possible outcome disagrees.
export function clashes(t, reading, decisions) {
  const facts = Object.keys(t.facts || {}),
    out = [];
  for (const d of decisions) {
    const theirs = Object.keys(d.facts || {});
    if (
      !d.then ||
      !theirs.length ||
      !(theirs.every((f) => facts.includes(f)) || facts.every((f) => theirs.includes(f)))
    )
      continue;
    const all = possible(reading, d.facts),
      differ = (x) => {
        const shared = Object.keys(x.then).filter((k) => own(d.then, k));
        return shared.length > 0 && shared.some((k) => tidy(x.then[k]) !== tidy(d.then[k]));
      };
    if (all.length && all.every(differ)) out.push({ ...d, now: all.at(-1).say });
  }
  return out;
}

// Looks for a case where finished code and the version people chose part ways. It starts from the cases people know, then changes one thing at a time, then two,
// around every limit in the rule and every number in the code. It returns the difference closest to a case people know, and one with a zero in it only when there is no other:
// for someone who paid nothing, a full refund and no refund are the same thing.
export function hunt(t, reading, run, inCode = [], skip = () => false, most = 1500, clock = Date.now) {
  const base = t.situations.filter((s) => !/^(own|hunt)\d/.test(s.id)),
    keys = Object.keys(t.facts),
    conds = reading.rules.flatMap((x) => x.if),
    seen = new Set(),
    out = { tried: 0, differ: 0, skipped: 0, found: null, zero: false },
    end = clock() + 5000,
    full = () => out.tried >= most || (out.tried % 20 === 0 && clock() > end);
  const pool = Object.fromEntries(
    keys.map((k) => {
      const vals = base.map((s) => s.facts[k]),
        lims = conds.filter((c) => c[0] === k).map((c) => c[2]);
      if (typeof vals[0] === 'boolean') return [k, [true, false]];
      if (typeof vals[0] !== 'number') return [k, [...new Set([...vals, ...lims])]];
      const all = [...vals, ...lims],
        whole = all.every(Number.isInteger),
        least = Math.min(...all),
        low = least > 0 ? (whole ? 1 : least / 2) : least,
        high = Math.max(...all) * 2; // a count can always be one, even when nobody gave that example
      return [
        k,
        [
          ...new Set([
            ...vals,
            ...lims,
            ...[...lims, ...inCode].flatMap((n) => [n - 1, n + 1, n]),
            ...(whole && least > 1 ? [1] : []),
          ]),
        ].filter((n) => n >= low && n <= Math.max(high, low + 1) && (!whole || Number.isInteger(n))),
      ];
    }),
  );
  const look = (s, facts, changed) => {
    const id = JSON.stringify(keys.map((k) => facts[k]));
    if (seen.has(id)) return;
    seen.add(id);
    out.tried++;
    const want = play(reading, { facts });
    let got;
    try {
      got = run(facts);
    } catch {
      got = {};
    }
    if (!want || same(want.then, got)) return;
    const rule = reading.rules.findIndex((x) => fits(x.if, facts));
    if (skip({ like: s.id, changed, facts, rule, got })) {
      out.skipped++;
      return;
    }
    out.differ++;
    const zero = Object.values(facts).includes(0);
    if (out.found && (zero || !out.zero)) return;
    out.zero = zero;
    out.found = { like: s.id, changed, facts, rule, then: want.then, say: want.say, got };
  };
  (() => {
    for (const s of base) look(s, { ...s.facts }, []);
    for (const s of base)
      for (const k of keys)
        for (const v of pool[k]) {
          if (full()) return;
          if (v !== s.facts[k]) look(s, { ...s.facts, [k]: v }, [k]);
        }
    for (const s of base)
      for (const [i, k] of keys.entries())
        for (const j of keys.slice(i + 1))
          for (const v of pool[k])
            for (const w of pool[j]) {
              if (full()) return;
              if (v !== s.facts[k] && w !== s.facts[j]) look(s, { ...s.facts, [k]: v, [j]: w }, [k, j]);
            }
  })();
  out.every =
    keys.every((k) => typeof base[0].facts[k] !== 'number') &&
    out.tried === keys.reduce((n, k) => n * pool[k].length, 1); // there were so few cases that it tried all of them
  return out;
}

// Cases right at the limits of a rule: one below, on it and one above. They're the ones a later change breaks most easily.
export function edges(t, reading, most = 12) {
  const out = new Map(),
    base = t.situations.filter((s) => !/^(own|hunt)\d/.test(s.id)),
    known = new Set(t.situations.map((s) => JSON.stringify(s.facts)));
  for (const c of reading.rules.flatMap((x) => x.if))
    if (typeof c[2] === 'number')
      for (const s of base) {
        if (play(reading, s).then === undefined || Object.values(s.facts).includes(0)) continue;
        const seen = [c[2] - 1, c[2], c[2] + 1]
          .filter((n) => n >= 0)
          .map((n) => {
            const facts = { ...s.facts, [c[0]]: n };
            return { facts, x: play(reading, { facts }) };
          });
        if (new Set(seen.map((e) => e.x.key)).size < 2) continue;
        for (const { facts, x } of seen) {
          const id = JSON.stringify(facts);
          if (!known.has(id) && !out.has(id)) out.set(id, { facts, then: x.then, say: x.say });
        }
        break;
      }
  return [...out.values()].slice(0, most);
}
