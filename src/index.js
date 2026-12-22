// Connects the app to Jira and Forge storage. Everything runs as the signed-in person.
import api, { route } from '@forge/api';
import { kvs, WhereConditions } from '@forge/kvs';
import Resolver from '@forge/resolver';
import { makeService } from './service.js';
import { makeJira } from './jira.js';
import { Oops } from './oops.js';
import * as samples from './samples.js';

const store = {
  get: (k) => kvs.get(k),
  set: (k, v) => kvs.set(k, v),
  del: (k) => kvs.delete(k),
  // Two people can press at the same instant. Only the first to claim the next version of a request may save it. A claim older than 30 seconds came from a save that broke off, so it no longer counts.
  async claim(k) {
    try {
      await kvs.set(k, { at: Date.now() }, { keyPolicy: 'FAIL_IF_EXISTS', ttl: { value: 1, unit: 'HOURS' } });
      return true;
    } catch (e) {
      const c = await kvs.get(k);
      if (c === undefined && !/exist/i.test(`${e?.code} ${e?.message}`)) throw e;
      if (c && Date.now() - c.at < 30000) return false;
      await kvs.set(k, { at: Date.now() });
      return true;
    }
  },
  async list(prefix) {
    const out = [];
    let cursor;
    do {
      let q = kvs.query().where('key', WhereConditions.beginsWith(prefix)).limit(100);
      if (cursor) q = q.cursor(cursor);
      const r = await q.getMany();
      out.push(...r.results.map((x) => x.value));
      cursor = r.nextCursor;
    } while (cursor && out.length < 1000);
    return out;
  },
};

const jira = makeJira({ ask: (url) => api.asUser().requestJira(url), route });

async function whoAmI(accountId) {
  const saved = accountId && (await kvs.get('who:' + accountId));
  if (saved) return { id: accountId, name: saved };
  let mine = null;
  try {
    mine = await jira.me(accountId);
  } catch (e) {
    if (!(e instanceof Oops)) throw e;
  } // a name isn't worth stopping for
  if (mine) {
    await kvs.set('who:' + mine.id, mine.name);
    return mine;
  }
  return { id: accountId || 'someone', name: 'A teammate' };
}
const service = async (accountId) =>
  makeService({ store, jira, samples, now: () => new Date(), me: await whoAmI(accountId) });

// Jira shows its own “Allow access” question when this error reaches it, so it must never be swallowed.
const consent = (e) => {
  if (e?.name === 'NEEDS_AUTHENTICATION_ERR') throw e;
};
const resolver = new Resolver();
const CAN = [
  'home',
  'open',
  'fromIssue',
  'tap',
  'seal',
  'words',
  'ownCase',
  'took',
  'settle',
  'ruleRight',
  'because',
  'ask',
  'unask',
  'number',
  'reply',
  'cancelChange',
  'handIn',
  'found',
  'lookAgain',
  'sampleBuild',
  'unseal',
  'fine',
  'restart',
  'loadSamples',
  'clearSamples',
];
for (const name of CAN)
  resolver.define(name, async ({ payload, context }) => {
    try {
      return { ok: await (await service(context.accountId))[name](payload || {}) };
    } catch (e) {
      consent(e);
      if (e instanceof Oops) return { oops: e.message };
      console.error(name, e);
      return { oops: 'Something went wrong on our side. Try again.' };
    }
  });
export const handler = resolver.getDefinitions();

const agent = (name) => async (payload, context) => {
  try {
    const p = { ...payload, key: payload.key || payload.context?.jira?.issueKey };
    return await (await service(context?.principal?.accountId))[name](p);
  } catch (e) {
    consent(e);
    if (e instanceof Oops) return { problem: e.message };
    console.error(name, e);
    return { problem: 'Something went wrong. Try again.' };
  }
};
export const agentRequest = agent('agentRequest'),
  agentSave = agent('agentSave'),
  agentBrief = agent('agentBrief'),
  agentHandIn = agent('agentHandIn'),
  agentWhy = agent('agentWhy'),
  agentOpenTickets = agent('agentOpenTickets');
