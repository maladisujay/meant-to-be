// Made-up teams, so anyone can try the whole app in a minute without Rovo. One gym, plus a team for each kind of work.
import { TABLES } from './samples-data.js';
import { CODE } from './samples-code.js';
import { TESTS } from './samples-tests.js';
import { play } from './core.js';
const who = (...names) => names.map((name) => ({ id: 'sample-' + name.toLowerCase(), name }));
const GYM = who('Grace', 'Omar', 'Lena'),
  SOFTWARE = who('Noor', 'Ben', 'Ines'),
  BUSINESS = who('Ruth', 'Mei', 'Carl'),
  SPECIAL = who('Amira', 'Jon', 'Vera');
const base = (team, people, id, label, author, extra = {}) => ({
  id,
  team,
  label,
  author: people[author],
  people,
  text: TABLES[id].text,
  table: TABLES[id].table,
  taps: [],
  numbers: {},
  version: 1,
  builds: [],
  ...extra,
});
const tapAs = (id, reading, sids, who, when, sealedSid) =>
  [...sids, ...(sealedSid ? [sealedSid] : [])].map((sid) => {
    const t = TABLES[id].table,
      s = t.situations.find((x) => x.id === sid),
      x = play(
        t.readings.find((r) => r.id === reading),
        s,
      );
    return {
      id: `${id}-${sid}`,
      sid,
      text: s.text,
      facts: s.facts,
      then: x.then,
      say: x.say,
      by: who,
      at: when,
      ...(sid === sealedSid ? { sealed: true } : {}),
    };
  });
export const builds = CODE;
export const tests = (id, reading, kind) => {
  const T = TABLES[id].table,
    named = (o, l) => Object.fromEntries(Object.keys(o).map((k, i) => [k, l[i]]));
  return TESTS[id]?.[reading]?.[kind]?.map(([x, y]) => ({ x: named(T.facts, x), expect: named(T.results, y) })) || null;
};
export function make({ now }) {
  const ago = (d) => new Date(now().getTime() - d * 864e5).toISOString(),
    gym = (...a) => base('gym', GYM, ...a),
    soft = (...a) => base('software', SOFTWARE, ...a),
    biz = (...a) => base('business', BUSINESS, ...a),
    pro = (...a) => base('specialist', SPECIAL, ...a);
  return [
    gym('booking', 'Front desk', 0),
    gym('painless', 'Marketing', 2),
    gym('classes', 'Front desk', 1),
    gym('basket', 'Gym shop', 2, { taps: tapAs('basket', 'C', ['s1', 's2'], GYM[2], ago(6), 's3'), version: 4 }),
    gym('share', 'Real request, 1,013 votes on Atlassian’s public tracker', 1),
    gym('mentions', 'From Atlassian’s public tracker, CONFCLOUD-23015', 1),
    gym('checkin', 'Holiday cottage', 0),
    soft('lock', 'Sign-in', 0),
    soft('friday', 'Releases', 1),
    soft('review', 'Code review', 1),
    soft('stale', 'Bug triage', 2),
    biz('discount', 'Marketing', 1),
    biz('expenses', 'Finance', 0),
    biz('holiday', 'HR', 2),
    biz('invoice', 'Sales', 0),
    biz('delivery', 'Online shop', 1),
    biz('salesreport', 'Sales', 1),
    pro('fridge', 'Health clinic', 0),
    pro('reminder', 'Health clinic', 0),
    pro('tolerance', 'Factory', 1),
    pro('transfer', 'Bank', 2),
    pro('service', 'Car garage', 1),
    pro('late', 'Delivery company', 2),
  ];
}
