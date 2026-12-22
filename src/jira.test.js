import test from 'node:test';
import assert from 'node:assert/strict';
import { makeJira } from './jira.js';
import { Oops } from './oops.js';
const route = (s, ...v) => s.map((x, i) => x + (i < v.length ? encodeURIComponent(v[i]) : '')).join(''),
  says = (status, body = {}, headers = {}) => ({
    ok: status < 300,
    status,
    json: async () => body,
    headers: { get: (k) => headers[k] ?? null },
  });
const make = (answers) => {
  const urls = [],
    waits = [];
  return {
    urls,
    waits,
    jira: makeJira({
      route,
      wait: async (ms) => void waits.push(ms),
      ask: async (url) => {
        urls.push(url);
        const a = typeof answers === 'function' ? answers(url) : answers.shift();
        if (a instanceof Error) throw a;
        return a;
      },
    }),
  };
};
test('when Jira is busy the app waits as long as it asks for and tries again', async () => {
  const { jira, waits } = make([
    says(429, {}, { 'retry-after': '2' }),
    says(503),
    says(200, { fields: { summary: 'Hello' } }),
  ]);
  assert.equal((await jira.issue('GYM-1')).text, 'Hello');
  assert.deepEqual(waits, [2000, 1200]);
});
test('a busy Jira is never mistaken for a ticket that isn’t there', async () => {
  for (const go of [
    (j) => j.issue('GYM-1'),
    (j) => j.visible(['GYM-1']),
    (j) => j.visible(['GYM-1', 'GYM-2']),
    (j) => j.open(''),
  ])
    await assert.rejects(go(make(() => says(429)).jira), (e) => e instanceof Oops && /too busy/.test(e.message));
  await assert.rejects(make(() => new Error('network')).jira.issue('GYM-1'), Oops);
});
test('a ticket this person can’t open is simply not shown', async () => {
  assert.equal(await make([says(404)]).jira.issue('GYM-1'), null);
  assert.deepEqual([...(await make([says(403)]).jira.visible(['GYM-1']))], []);
});
test('Jira’s own question for access is passed on, not swallowed or repeated', async () => {
  const e = Object.assign(new Error('Authentication Required'), { name: 'NEEDS_AUTHENTICATION_ERR' }),
    { jira, urls } = make(() => e);
  await assert.rejects(jira.issue('GYM-1'), (x) => x === e);
  assert.equal(urls.length, 1);
});
test('one deleted ticket doesn’t hide the others', async () => {
  const { jira } = make((url) => (url.includes('search') ? says(400) : says(url.includes('GYM-2') ? 404 : 200)));
  assert.deepEqual([...(await jira.visible(['GYM-1', 'GYM-2', 'GYM-3']))], ['GYM-1', 'GYM-3']);
});
test('nothing but a real ticket key ever goes into a search', async () => {
  const { jira, urls } = make(() => says(200, { issues: [] }));
  await jira.visible(['GYM-1) OR (1=1', 'x', '']);
  assert.equal(urls.length, 0);
});
test('formatted descriptions become plain text, and people are listed once', async () => {
  const p = (id, n) => ({ accountId: id, displayName: n }),
    t = (text) => ({ type: 'text', text });
  const { jira } = make([
    says(200, {
      fields: {
        summary: 'S',
        description: {
          content: [
            { type: 'paragraph', content: [t('one'), { type: 'hardBreak' }, t('two')] },
            { type: 'bulletList', content: [{ type: 'listItem', content: [t('three')] }] },
          ],
        },
        reporter: p('a', 'Ann'),
        assignee: p('a', 'Ann'),
        comment: { comments: [{ author: p('b', 'Bo') }] },
      },
    }),
  ]);
  const i = await jira.issue('GYM-1');
  assert.equal(i.text, 'S\none\ntwo\nthree');
  assert.deepEqual(
    i.people.map((x) => x.name),
    ['Ann', 'Bo'],
  );
});
