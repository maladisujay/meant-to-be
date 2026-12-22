import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { invoke, view, rovo, router } from '@forge/bridge';
import { App } from './app.jsx';
import './main.css';

const call = async (name, payload) => {
  const r = await invoke(name, payload || {});
  if (r?.oops) throw new Error(r.oops);
  return r.ok;
};
// When the chat was closed, Jira opens it but loses the question. The page gets narrower when that happens, so the question is sent once more.
let again = 0;
async function askRovo(open) {
  const mine = ++again,
    wide = window.innerWidth;
  await open();
  for (let i = 0; i < 16; i++) {
    await new Promise((r) => setTimeout(r, 500));
    if (mine !== again) return;
    if (window.innerWidth < wide - 150) {
      await new Promise((r) => setTimeout(r, 2500));
      if (mine === again) await open();
      return;
    }
  }
}
// If a screen ever breaks, people get a way back instead of an empty page.
class Safe extends React.Component {
  state = { broke: false };
  static getDerivedStateFromError() {
    return { broke: true };
  }
  componentDidCatch(e) {
    console.error(e);
  }
  render() {
    return this.state.broke ? (
      <main className="crash">
        <h1>This screen broke.</h1>
        <p className="lead">Your answers are saved. Open the page again to carry on.</p>
        <button className="press" onClick={() => this.setState({ broke: false })}>
          Open it again
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}
function Start() {
  const [ready, setReady] = useState(null);
  useEffect(() => {
    Promise.all([view.getContext(), rovo.isEnabled().catch(() => false)]).then(
      ([c, on]) => setReady({ issueKey: c.extension?.issue?.key || null, on }),
      () => setReady({ issueKey: null, on: false }),
    );
  }, []);
  if (!ready) return null;
  const ask = ready.on
    ? (prompt) =>
        askRovo(() => rovo.open({ type: 'forge', agentName: 'To the Letter', agentKey: 'letter-agent', prompt }))
    : null;
  return (
    <App
      inJira
      call={call}
      rovo={ask}
      issueKey={ready.issueKey}
      openIssue={(key) => router.open(`/browse/${encodeURIComponent(key)}`)}
    />
  );
}
view.theme.enable();
createRoot(document.getElementById('root')).render(
  <Safe>
    <Start />
  </Safe>,
);
