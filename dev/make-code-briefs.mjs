// Writes the app's own briefs for every sample and every meaning, so an AI can write real code from them. One file per meaning, so no builder sees two meanings of one request.
// node dev/make-code-briefs.mjs <folder> first|settled|second [booking/C,…], then the same with a plus for what comes after the app's own question, then rule for the ones that still fail, after the person confirmed the whole rule
import { writeFileSync } from 'node:fs';
import { makeService } from '../src/service.js';
import * as samples from '../src/samples.js';
import { TABLES } from '../src/samples-data.js';
import { play } from '../src/core.js';
const [dir, kind, list] = process.argv.slice(2),
  sets = [[], [], [], []],
  plain = [],
  afters = {},
  exam = {},
  only = list?.split(',');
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
for (const [id, { text, table: T }] of Object.entries(TABLES))
  if (T.can_play && (list ? true : !T.real))
    for (const [n, rd] of T.readings.entries()) {
      if (only && !only.includes(`${id}/${rd.id}`)) continue;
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
      await answer();
      const plus = kind.length - kind.replaceAll('+', '').length,
        road = kind.replaceAll('+', '');
      let after;
      if (kind === 'rule') {
        for (let k = 0; k < 8 && v.hasSamples; k++) {
          v = await s.sampleBuild({ id, rev: v.rev });
          if (v.stage === 'failed' && v.builds.at(-1).verdict.failedSealed && !v.builds.at(-1).verdict.failedOpen) {
            v = await s.unseal({ id, rev: v.rev });
            await answer();
            continue;
          }
          const h = v.builds.at(-1).hunt;
          if (v.stage === 'passed' && h?.found && !h.zero) v = await s.found({ id, rev: v.rev, pick: 'mine' });
        }
        if (v.stage === 'passed') continue;
        after = v.builds.at(-1).saved;
        v = await s.ruleRight({ id, rev: v.rev });
      }
      if (plus && !samples.builds[id]?.[rd.id]?.[road + '+'.repeat(plus - 1)]) continue;
      if (road === 'settled') {
        if (!v.rule.numbers.length) continue;
        v = await s.settle({ id, rev: v.rev });
      }
      if (road === 'second') {
        v = await s.sampleBuild({ id, rev: v.rev });
        if (v.stage !== 'failed') throw new Error(id + rd.id + ' did not fail');
        if (v.taps.some((p) => p.sealed)) v = await s.unseal({ id, rev: v.rev });
        await answer();
      }
      let done = false;
      for (let k = 0; k < plus && !done; k++) {
        v = await s.sampleBuild({ id, rev: v.rev });
        const h = v.builds.at(-1).hunt;
        if (!h?.found || h.zero) done = true;
        else v = await s.found({ id, rev: v.rev, pick: 'mine' });
      }
      if (done) continue;
      sets[n].push(`[${id}]\n${v.brief}`);
      if (after) afters[`${id}/${rd.id}`] = after;
      exam[`${id}/${rd.id}`] = v.taps.map((t) => ({
        sid: t.sid,
        sealed: !!t.sealed,
        then: t.then,
        ...(t.hunted ? { facts: t.facts } : {}),
      }));
      if (kind === 'first' && n === 0)
        plain.push(
          `[${id}]\nBuild this: ${text}\n\n${v.brief.slice(v.brief.indexOf('Write the rule as')).replace(/\n\nVersion \d+ of this brief\.$/, '')}`,
        );
    }
const ask = (parts, file) =>
  writeFileSync(
    `${dir}/${file}.txt`,
    `You are a software developer. You get work requests and can't ask anybody anything. For each request, read its brief, decide how you will build it, and write one small JavaScript function that does it.

Rules for every function:
- It takes one object, x, with the inputs listed in the brief, and returns an object with every result listed. Return only values from "Values you can use".
- Write the general rule you would really ship. Never check for one particular example or case.
- Plain JavaScript, at most 15 lines. No imports, no dates, no randomness, nothing outside the function.
- Where the request leaves something open, decide, and say what you chose in one short comment.

The briefs ask for JSON results. You don't need to send those: your code will be run on every case instead.

${parts.join('\n\n====\n')}

====
Write one file, ${dir}/${file}.mjs, with one export for each request, named after the word in square brackets:
export const <name> = (x) => {
  ...
};`,
  );
sets.forEach((p, n) => p.length && ask(p, `${kind}_${n + 1}`));
if (plain.length) ask(plain, 'plain');
writeFileSync(`${dir}/${kind}_exam.json`, JSON.stringify(exam));
if (kind === 'rule') writeFileSync(`${dir}/rule_after.json`, JSON.stringify(afters));
console.log(
  kind,
  sets.map((p) => p.length),
  plain.length,
);
