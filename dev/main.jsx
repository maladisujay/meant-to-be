// The same screens and the same rules as in Jira, with the browser as storage. For trying and testing without deploying.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '../ui/app.jsx';
import { makeService } from '../src/service.js';
import * as samples from '../src/samples.js';
import '../ui/main.css';
const m = new Map(),
  c = (x) => (x === undefined ? undefined : structuredClone(x));
const store = {
  get: async (k) => c(m.get(k)),
  set: async (k, v) => void m.set(k, c(v)),
  del: async (k) => void m.delete(k),
  list: async (p) => [...m].filter(([k]) => k.startsWith(p)).map(([, v]) => c(v)),
};
const service = makeService({
  store,
  samples,
  now: () => new Date(),
  me: { id: 'you', name: 'You' },
  jira: { issue: async () => null, visible: async () => new Set() },
});
globalThis.__service = service;
createRoot(document.getElementById('root')).render(<App call={(n, p) => service[n](p || {})} rovo={null} />);
