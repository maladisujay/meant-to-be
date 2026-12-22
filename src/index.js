// Connects the app to Jira and Forge storage. Everything runs as the signed-in person.
import api, { route } from '@forge/api';
import { kvs, WhereConditions } from '@forge/kvs';
import Resolver from '@forge/resolver';
import { makeService, Oops } from './service.js';
import * as samples from './samples.js';

const store = {
  get: (k) => kvs.get(k), set: (k, v) => kvs.set(k, v), del: (k) => kvs.delete(k),
  async list(prefix) { const out = []; let cursor; do { let q = kvs.query().where('key', WhereConditions.beginsWith(prefix)).limit(100); if (cursor) q = q.cursor(cursor); const r = await q.getMany(); out.push(...r.results.map((x) => x.value)); cursor = r.nextCursor; } while (cursor && out.length < 1000); return out; },
};

const words = (n) => { if (!n) return ''; if (typeof n === 'string') return n; if (n.type === 'text') return n.text || ''; if (n.type === 'hardBreak') return '\n'; const s = (n.content || []).map(words).join(''); return ['paragraph', 'heading', 'listItem'].includes(n.type) ? s + '\n' : s; };
const person = (u) => (u?.accountId ? { id: u.accountId, name: u.displayName || 'A teammate' } : null);
const search = async (jql, fields, max) => { const r = await api.asUser().requestJira(route`/rest/api/3/search/jql?jql=${jql}&fields=${fields}&maxResults=${max}`); return r.ok ? (await r.json()).issues || [] : []; };

const jira = {
  async issue(key) {
    const r = await api.asUser().requestJira(route`/rest/api/3/issue/${key}?fields=summary,description,reporter,assignee,comment`); if (!r.ok) return null;
    const f = (await r.json()).fields, body = words(f.description).trim(), people = [f.reporter, f.assignee, ...(f.comment?.comments || []).map((c) => c.author)].map(person).filter(Boolean);
    return { text: [f.summary, body].filter(Boolean).join('\n').slice(0, 4000), author: person(f.reporter), people: [...new Map(people.map((p) => [p.id, p])).values()] };
  },
  async open(project) { const found = await search(`${project ? `project = "${project}" AND ` : ''}statusCategory != Done AND updated >= -400d ORDER BY updated DESC`, 'summary,description,issuetype', 25); return found.map((i) => ({ ticket: i.key, type: i.fields.issuetype?.name, request: [i.fields.summary, words(i.fields.description).trim()].filter(Boolean).join('\n').slice(0, 350) })); },
  async visible(keys) { const ok = new Set(), safe = keys.filter((k) => /^[A-Z][A-Z0-9_]+-\d+$/.test(k)); for (let i = 0; i < safe.length; i += 50) { const part = safe.slice(i, i + 50); const found = await search(`key in (${part.join(',')})`, 'summary', 50); if (found.length) found.forEach((x) => ok.add(x.key)); else for (const k of part) if ((await api.asUser().requestJira(route`/rest/api/3/issue/${k}?fields=summary`)).ok) ok.add(k); } return ok; },
};

// The app may only read tickets, so it learns your name from a ticket you reported or were given.
async function whoAmI(accountId) {
  const saved = accountId && (await kvs.get('who:' + accountId)); if (saved) return { id: accountId, name: saved };
  const [i] = await search('reporter = currentUser() OR assignee = currentUser()', 'reporter,assignee', 1); const mine = i && [i.fields.reporter, i.fields.assignee].map(person).find((p) => p && (!accountId || p.id === accountId));
  if (mine) { await kvs.set('who:' + mine.id, mine.name); return mine; } return { id: accountId || 'someone', name: 'A teammate' };
}
const service = async (accountId) => makeService({ store, jira, samples, now: () => new Date(), me: await whoAmI(accountId) });

const resolver = new Resolver();
const CAN = ['home', 'open', 'fromIssue', 'tap', 'seal', 'words', 'ownCase', 'took', 'settle', 'ruleRight', 'because', 'ask', 'unask', 'number', 'reply', 'cancelChange', 'handIn', 'found', 'sampleBuild', 'unseal', 'fine', 'restart', 'loadSamples', 'clearSamples'];
for (const name of CAN) resolver.define(name, async ({ payload, context }) => { try { return { ok: await (await service(context.accountId))[name](payload || {}) }; } catch (e) { if (e instanceof Oops) return { oops: e.message }; console.error(name, e); return { oops: 'Something went wrong on our side. Try again.' }; } });
export const handler = resolver.getDefinitions();

const agent = (name) => async (payload, context) => { try { const p = { ...payload, key: payload.key || payload.context?.jira?.issueKey }; return await (await service(context?.principal?.accountId))[name](p); } catch (e) { if (e instanceof Oops) return { problem: e.message }; console.error(name, e); return { problem: 'Something went wrong. Try again.' }; } };
export const agentRequest = agent('agentRequest'), agentSave = agent('agentSave'), agentBrief = agent('agentBrief'), agentHandIn = agent('agentHandIn'), agentWhy = agent('agentWhy'), agentOpenTickets = agent('agentOpenTickets');
