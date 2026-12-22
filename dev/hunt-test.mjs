// Plays every one of the 75 meanings through the app with the saved programs, answering each question the way that meaning would. node dev/hunt-test.mjs [list]
// "Same everywhere" is stricter than the test in make-code.mjs: the program has to do what was meant in every case the app can try, not only in the listed ones.
import { makeService } from '../src/service.js';
import * as samples from '../src/samples.js';
import { TABLES } from '../src/samples-data.js';
import { play, hunt } from '../src/core.js';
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
const out = {
  meanings: 0,
  tried: [],
  alone: 0,
  first: 0,
  sealed: 0,
  beforeRule: 0,
  confirmed: 0,
  end: 0,
  foundIn: 0,
  questions: [],
  wrongButPassed: 0,
  zeroOnlyAtEnd: 0,
  stillWrong: [],
};
for (const [id, { table: T }] of Object.entries(TABLES))
  if (T.can_play && !T.real)
    for (const rd of T.readings) {
      const s = makeService({ store: mem(), jira: {}, now: () => new Date(), me: { id: 'you', name: 'You' }, samples });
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
              rd,
              T.situations.find((x) => x.id === v.q.sid),
            ).key,
          });
      };
      const look = (code) => {
          const p = load(code),
            h = hunt(T, rd, p.run, p.numbers);
          return { same: h.differ === 0, real: h.differ > 0 && !h.zero, tried: h.tried };
        },
        build = async () => {
          v = await s.sampleBuild({ id, rev: v.rev });
          return look(v.builds.at(-1).code);
        };
      out.meanings++;
      out.alone += !look(samples.builds[id].plain.code).real;
      await answer();
      let r = await build();
      out.first += !r.real;
      out.tried.push(r.tried);
      if (v.stage === 'failed') {
        if (v.taps.some((p) => p.sealed)) v = await s.unseal({ id, rev: v.rev });
        await answer();
        r = await build();
      }
      out.sealed += !r.real;
      out.wrongButPassed += r.real && v.stage === 'passed';
      let q = 0;
      while (v.stage === 'passed' && v.builds.at(-1).hunt?.found && !v.builds.at(-1).hunt.zero) {
        v = await s.found({ id, rev: v.rev, pick: 'mine' });
        q++;
        if (!v.hasSamples) break;
        r = await build();
      }
      out.beforeRule += !r.real && v.stage === 'passed';
      if (v.canConfirm) {
        out.confirmed++;
        v = await s.ruleRight({ id, rev: v.rev });
        if (v.hasSamples) r = await build();
      }
      if (q) {
        out.foundIn++;
        out.questions.push(q);
      }
      out.end += !r.real && v.stage === 'passed';
      out.zeroOnlyAtEnd += !r.real && !r.same;
      if (r.real || v.stage !== 'passed')
        out.stillWrong.push(`${id}/${rd.id}${v.stage === 'passed' ? '' : ' (caught)'}`);
    }
out.tried = {
  least: Math.min(...out.tried),
  middle: out.tried.sort((a, b) => a - b)[out.tried.length >> 1],
  most: Math.max(...out.tried),
  all: out.tried.reduce((a, b) => a + b, 0),
};
out.questions = out.questions.reduce((a, b) => ({ ...a, [b]: (a[b] || 0) + 1 }), {});
console.log(JSON.stringify(out, null, 1));
