// Turns people's answers into ordinary tests, to keep next to the real code. They come from what people meant, not from the AI that wrote the code.
const line = (s) =>
  String(s ?? '')
    .replace(/\s+/g, ' ')
    .trim();
const py = (v) => (v === true ? 'True' : v === false ? 'False' : JSON.stringify(v)),
  dict = (o) =>
    `{${Object.entries(o)
      .map(([k, v]) => `${JSON.stringify(k)}: ${py(v)}`)
      .join(', ')}}`;
export const LANGUAGES = [
  ['js', 'JavaScript'],
  ['py', 'Python'],
];
// answers: what people tapped. edges: cases right at the limits of the rule they chose.
export function asTests({ key, text, answers, edges = [] }, language = 'js') {
  const what = line(text).slice(0, 160),
    head = [
      `What people meant by ${key ? `${key}: ` : ''}${what}`,
      'Made from their own answers, not by the AI that wrote the code.',
    ];
  const all = [
    ...answers
      .filter((p) => p.then)
      .map((p) => ({ name: `${line(p.text)} -> ${line(p.say)}${p.by?.name ? ` (${p.by.name})` : ''}`, ...p })),
    ...edges.map((p) => ({
      name: `At the limit: ${Object.entries(p.facts)
        .map(([k, v]) => `${k} = ${v}`)
        .join(', ')} -> ${line(p.say)}`,
      ...p,
    })),
  ];
  if (language === 'py')
    return (
      [
        ...head.map((x) => `# ${x}`),
        'from build import build  # your own function',
        '',
        ...all.flatMap((p, i) => [
          '',
          `def test_${i + 1}():`,
          `    # ${p.name}`,
          `    assert build(${dict(p.facts)}) == ${dict(p.then)}`,
        ]),
      ].join('\n') + '\n'
    );
  return (
    [
      ...head.map((x) => `// ${x}`),
      "import test from 'node:test';",
      "import assert from 'node:assert/strict';",
      "import { build } from './build.js'; // your own function",
      '',
      ...all.map(
        (p) =>
          `test(${JSON.stringify(p.name)}, () => {\n  assert.deepEqual(build(${JSON.stringify(p.facts)}), ${JSON.stringify(p.then)});\n});`,
      ),
    ].join('\n') + '\n'
  );
}
