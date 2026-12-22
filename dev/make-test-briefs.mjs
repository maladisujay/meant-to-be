// Asks the AI for the tests it would ship with the code it wrote, so we can see whether they notice its own mistakes. node dev/make-test-briefs.mjs evidence/code [first], where first means the first tries that were later built again
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { TABLES } from '../src/samples-data.js';
import { CODE } from '../src/samples-code.js';
const dir = process.argv[2],
  early = process.argv[3] === 'first';
for (const n of [1, 2, 3, 4]) {
  const parts = [];
  for (const [id, { table: T }] of Object.entries(TABLES))
    if (
      T.can_play &&
      !!T.real === /real-sample/.test(dir) &&
      T.readings[n - 1] &&
      (!early || CODE[id][T.readings[n - 1].id].second)
    ) {
      const rd = T.readings[n - 1],
        kind = !early && CODE[id][rd.id].second ? 'second' : 'first',
        all = readFileSync(`${dir}/${kind}_${n}.txt`, 'utf8'),
        brief = all.split(/\n\n(?=\[)|\n\n====\n/).find((x) => x.startsWith(`[${id}]`));
      if (!brief) throw new Error(id);
      parts.push(`${brief}\n\nThe function you wrote for it:\n${CODE[id][rd.id][kind].code}`);
    }
  if (!parts.length) continue;
  const file = `tests_${early ? 'first_' : ''}${n}`;
  writeFileSync(
    `${dir}/${file}.txt`,
    `You are a software developer. You got the work requests below and wrote one small JavaScript function for each. Now write the tests you would ship with each function, so your team can trust it.\n\nRules:\n- Exactly 6 tests for each function. Each has the inputs and the result that is right for the request.\n- Cover the ordinary cases and the edges you think matter most, not only the examples in the brief.\n- Decide what is right from the request and the brief, the way you would in a real code review.\n\n${parts.join('\n\n====\n')}\n\n====\nWrite one file, ${dir}/${file}.json, with one JSON object. Its keys are the words in square brackets, and each value is a list of 6 tests:\n{"<name>": [{"x": {<inputs>}, "expect": {<every result>}}, …], …}`,
  );
  console.log(n, parts.length);
}
