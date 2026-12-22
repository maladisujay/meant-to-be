// Everything the app reads from Jira, always as the signed-in person. It never writes.
import { Oops } from './oops.js';

const words = (n) => {
  if (!n) return '';
  if (typeof n === 'string') return n;
  if (n.type === 'text') return n.text || '';
  if (n.type === 'hardBreak') return '\n';
  const s = (n.content || []).map(words).join('');
  return ['paragraph', 'heading', 'listItem'].includes(n.type) ? s + '\n' : s;
};
export const person = (u) => (u?.accountId ? { id: u.accountId, name: u.displayName || 'A teammate' } : null);
const AGAIN = new Set([429, 500, 502, 503, 504]),
  BUSY = 'Jira is too busy to answer right now. Nothing was lost. Try again in a minute.';

export function makeJira({ ask, route, wait = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  // When Jira is busy, it waits as long as Jira asks for, up to 5 seconds, and tries twice more. After that it says so, and never pretends a ticket isn't there.
  async function get(url) {
    for (let k = 0; ; k++) {
      let r = null;
      try {
        r = await ask(url);
      } catch (e) {
        if (e?.name === 'NEEDS_AUTHENTICATION_ERR' || k >= 2)
          throw e?.name === 'NEEDS_AUTHENTICATION_ERR' ? e : new Oops(BUSY);
      }
      if (r && !AGAIN.has(r.status)) return r;
      if (k >= 2) throw new Oops(BUSY);
      const said = Number(r?.headers?.get?.('retry-after')) * 1000;
      await wait(Math.min(5000, said > 0 ? said : 400 * 3 ** k));
    }
  }
  const search = async (jql, fields, max) => {
    const r = await get(route`/rest/api/3/search/jql?jql=${jql}&fields=${fields}&maxResults=${max}`);
    return r.ok ? (await r.json()).issues || [] : null;
  };
  const seen = async (key) => (await get(route`/rest/api/3/issue/${key}?fields=summary`)).ok;
  return {
    async issue(key) {
      const r = await get(route`/rest/api/3/issue/${key}?fields=summary,description,reporter,assignee,comment`);
      if (!r.ok) return null;
      const f = (await r.json()).fields || {},
        body = words(f.description).trim(),
        people = [f.reporter, f.assignee, ...(f.comment?.comments || []).map((c) => c.author)]
          .map(person)
          .filter(Boolean);
      return {
        text: [f.summary, body].filter(Boolean).join('\n').slice(0, 4000),
        author: person(f.reporter),
        people: [...new Map(people.map((p) => [p.id, p])).values()],
      };
    },
    async open(project) {
      const found = await search(
        `${project ? `project = "${project}" AND ` : ''}statusCategory != Done AND updated >= -400d ORDER BY updated DESC`,
        'summary,description,issuetype',
        25,
      );
      return (found || []).map((i) => ({
        ticket: i.key,
        type: i.fields.issuetype?.name,
        request: [i.fields.summary, words(i.fields.description).trim()].filter(Boolean).join('\n').slice(0, 350),
      }));
    },
    // Which of these tickets may this person see? Jira refuses the whole question when one ticket is gone, so then it asks one by one.
    async visible(keys) {
      const ok = new Set(),
        safe = keys.filter((k) => /^[A-Z][A-Z0-9_]+-\d+$/.test(k));
      for (let i = 0; i < safe.length; i += 50) {
        const part = safe.slice(i, i + 50),
          found = part.length > 1 ? await search(`key in (${part.join(',')})`, 'summary', 50) : null;
        if (found?.length) {
          found.forEach((x) => ok.add(x.key));
          continue;
        }
        for (let j = 0; j < part.length; j += 5)
          for (const [k, yes] of await Promise.all(part.slice(j, j + 5).map(async (k) => [k, await seen(k)])))
            if (yes) ok.add(k);
      }
      return ok;
    },
    // The app may only read tickets, so it learns your name from a ticket you reported or were given.
    async me(accountId) {
      const [i] = (await search('reporter = currentUser() OR assignee = currentUser()', 'reporter,assignee', 1)) || [];
      return (
        (i &&
          [i.fields.reporter, i.fields.assignee].map(person).find((p) => p && (!accountId || p.id === accountId))) ||
        null
      );
    },
  };
}
