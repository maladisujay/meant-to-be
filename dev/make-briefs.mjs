// Writes the app's own briefs for every sample and every meaning, so a real AI can build from them.
import { writeFileSync } from 'node:fs';
import { makeService } from '../src/service.js';
import * as samples from '../src/samples.js';
import { TABLES } from '../src/samples-data.js';
import { play } from '../src/core.js';
const dir = process.argv[2],
  sets = [[], [], [], []],
  plain = [],
  open = {};
const mem = () => {
  const m = new Map(),
    c = (x) => x && structuredClone(x);
  return {
    get: async (k) => c(m.get(k)),
    set: async (k, v) => void m.set(k, c(v)),
    del: async (k) => void m.delete(k),
    list: async () => [...m.values()].map(c),
  };
};
const only = process.argv[3]?.split(',');
for (const [id, { text, table }] of Object.entries(TABLES)) {
  if (!table.can_play || (only && !only.includes(id))) continue;
  let first = true;
  for (const [k, r] of table.readings.entries()) {
    const s = makeService({ store: mem(), jira: {}, now: () => new Date(), me: { id: 'you', name: 'You' }, samples });
    await s.loadSamples();
    let v = await s.open({ id });
    if (v.taps.length) v = await s.restart({ id, rev: v.rev });
    for (let n = 0; n < 9 && ['tap', 'seal'].includes(v.stage); n++) {
      const key = play(
        r,
        table.situations.find((x) => x.id === v.q.sid),
      ).key;
      v = await s[v.stage]({ id, rev: v.rev, sid: v.q.sid, way: key });
    }
    sets[k].push(`[${id}]\n${v.brief}`);
    open[`${id}/${r.id}`] = {
      taps: v.taps.map((t) => ({ sid: t.sid, sealed: !!t.sealed, then: t.then })),
      truth: Object.fromEntries(table.situations.map((x) => [x.id, play(r, x).then])),
    };
    if (first) {
      first = false;
      const cases = v.brief.slice(v.brief.indexOf('When it’s built')).replace(/\n\nVersion \d+ of this brief\.$/, '');
      plain.push(`[${id}]\nBuild this: ${text}\n\n${cases}`);
    }
  }
}
const how = (n) =>
    `You are a builder. You get work requests and can't ask anybody anything. For each request, read its brief, decide once how you will build it, then say what your version does in every case. Be consistent within a request. Decide by yourself, don't write a script.\n\n`,
  end = (n) =>
    `\n\n====\nWrite one JSON object to ${dir}/build_${n}.json, with one entry for each request: {"<name in square brackets>": {"<case>": {"<result>": value, ...}, ...}, ...}. Use true and false for yes and no. Every case and every result must be there.`;
sets.forEach((s, i) => writeFileSync(`${dir}/build_${i + 1}.txt`, how() + s.join('\n\n====\n') + end(i + 1)));
writeFileSync(`${dir}/build_plain.txt`, how() + plain.join('\n\n====\n') + end('plain'));
writeFileSync(`${dir}/truth.json`, JSON.stringify(open));
console.log(
  sets.map((s) => s.length),
  plain.length,
);
