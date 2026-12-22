import React, { useCallback, useEffect, useRef, useState } from 'react';
import { waysFor, guesses, NUMBER } from '../src/core.js';
import { asTests, LANGUAGES } from '../src/tests.js';

const ME = { id: null },
  mine = (p) => p.id === ME.id,
  nm = (p) => (mine(p) ? 'You' : p.name);
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five'];
const day = (iso) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
const STAGE = {
  versions: 'Needs versions',
  cannot: 'No choice needed',
  tap: 'Choose',
  seal: 'One to seal',
  change: 'Waiting for a yes',
  build: 'Ready to build',
  failed: 'Failed the check',
  passed: 'Does what was meant',
};

// call(name, payload) reaches the app's own code. In Jira that's Forge, in the trial it's the same code in the browser.
export function App({ call, rovo, issueKey, openIssue, inJira }) {
  const [page, setPage] = useState(issueKey ? { ticket: null } : { list: true }),
    [home, setHome] = useState(null),
    [T, setT] = useState(null),
    [oops, setOops] = useState(''),
    [busy, setBusy] = useState(false),
    [as, setAs] = useState(null),
    [team, setTeam] = useState('gym');
  const run = useCallback(
    async (name, payload) => {
      setBusy(true);
      setOops('');
      try {
        return await call(name, payload);
      } catch (e) {
        setOops(e.message);
        return null;
      } finally {
        setBusy(false);
      }
    },
    [call],
  );
  // In the sample team you play the person who asked, until you pick somebody else.
  ME.id = T?.me?.id ?? home?.me?.id;
  const role = T?.sample ? as || T.author.id : null;
  const goHome = useCallback(async () => {
    const h = await run('home');
    if (h) {
      setHome(h);
      setT(null);
      setPage((p) => (p.memory ? p : { list: true }));
    }
  }, [run]);
  const show = useCallback(
    async (id) => {
      const t = await (/^[A-Z][A-Z0-9_]+-\d+$/.test(id) ? run('fromIssue', { key: id }) : run('open', { id }));
      if (t) {
        setAs(null);
        setT(t);
        setPage({ ticket: id });
        globalThis.scrollTo?.(0, 0);
      }
    },
    [run],
  );
  useEffect(() => {
    if (issueKey) run('fromIssue', { key: issueKey }).then((t) => t && setT(t));
    else goHome();
  }, [issueKey, goHome, run]);
  // every change goes through here, so a clash with a teammate shows their version
  const act = useCallback(
    async (name, extra) => {
      const t = await run(name, { id: T.id, rev: T.rev, ...(role ? { as: role } : {}), ...extra });
      if (t) setT(t);
      else {
        try {
          setT(await call('open', { id: T.id }));
        } catch {
          /* the message is already on screen */
        }
      }
      return t;
    },
    [T, role, run, call],
  );
  const waits = T && (['versions', 'cannot', 'build', 'failed', 'change'].includes(T.stage) || T.waiting) && !T.sample;
  useEffect(() => {
    if (!waits) return;
    const h = setInterval(async () => {
      try {
        const t = await call('open', { id: T.id });
        if (t.rev !== T.rev) setT(t);
      } catch {
        /* try again next time */
      }
    }, 4000);
    return () => clearInterval(h);
  }, [waits, T, call]);

  return (
    <div className={'shell' + (issueKey ? ' panel' : inJira ? ' injira' : '')}>
      {!issueKey && (
        <header className="top">
          {!inJira && <strong>Meant To Be</strong>}
          <nav>
            <button
              aria-current={page.list || page.ticket ? 'page' : undefined}
              onClick={() => {
                setPage({ list: true });
                goHome();
              }}
            >
              Requests
            </button>
            <button
              aria-current={page.memory ? 'page' : undefined}
              onClick={() => {
                setPage({ memory: true });
                setT(null);
                run('home').then((h) => h && setHome(h));
              }}
            >
              What we meant
            </button>
          </nav>
        </header>
      )}
      {oops && (
        <p className="oops" role="alert">
          {oops}
        </p>
      )}
      {T ? (
        <Ticket
          key={T.id}
          {...{ T, act, busy, rovo, as: role, setAs, show, openIssue }}
          back={issueKey ? null : goHome}
        />
      ) : page.memory ? (
        <Memory home={home} show={show} />
      ) : page.list ? (
        <List {...{ rovo, team, setTeam, home, show, run, setHome, setT, setPage, busy }} />
      ) : (
        !oops && <p className="quiet">Opening…</p>
      )}
    </div>
  );
}

// The two samples to try first: one the sealed answer catches, and one only the search catches.
const FIRST = ['booking', 'expenses', 'share'],
  TEAMS = [
    ['gym', 'Start here'],
    ['software', 'Software team'],
    ['business', 'Business team'],
    ['specialist', 'More examples'],
  ];
function List({ rovo, team, setTeam, home, show, run, setHome, setT, setPage, busy }) {
  const [key, setKey] = useState('');
  if (!home) return <p className="quiet">Opening…</p>;
  const add = async (e) => {
      e.preventDefault();
      const t = await run('fromIssue', { key });
      if (t) {
        setT(t);
        setPage({ ticket: t.id });
      }
    },
    samples = async (n) => {
      const h = await run(n);
      if (h) setHome(h);
    };
  const real = home.tickets.filter((t) => !t.sample),
    play = home.tickets.filter((t) => t.sample);
  const rows = (list, first) => (
    <ul className="rows">
      {list.map((t) => (
        <li key={t.id}>
          <button onClick={() => show(t.id)}>
            <span className="what">
              <small>{t.key || t.label}</small>
              {t.text.split('\n')[0]}
            </span>
            <span className={'stage s-' + t.stage}>
              {first && t.id === FIRST[0] && t.stage === 'tap' && !t.taps ? (
                <em className="try">Try this one first</em>
              ) : t.waiting ? (
                `Waiting for ${t.waiting.to.name}`
              ) : t.change ? (
                `Waiting for ${t.change.asks.map((p) => p.name).join(' and ')}`
              ) : t.asks ? (
                'One more question'
              ) : (
                STAGE[t.stage]
              )}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
  const samplesPart = (
    <section>
      <h2>Sample teams</h2>
      {play.length ? (
        <>
          <div className="teams" role="group" aria-label="Sample teams">
            {TEAMS.map(([id, name]) => (
              <button key={id} aria-pressed={team === id} onClick={() => setTeam(id)}>
                {name}
              </button>
            ))}
          </div>
          {rows(
            team === 'gym'
              ? [
                  ...FIRST.flatMap((id) => play.filter((t) => t.id === id)),
                  ...play.filter((t) => (t.team || 'gym') === team && !FIRST.includes(t.id)),
                ]
              : play.filter((t) => t.team === team),
            team === 'gym',
          )}
          <p className="quiet">
            These teams are made up, and Claude Sonnet 5.6 wrote their versions and code in advance. On your own
            tickets, Rovo writes both when you ask. Either way, the app really runs the code.{' '}
            <Sure
              ask="Start the samples again"
              sure="This clears the sample answers for everyone on this site."
              yes="Start again"
              busy={busy}
              go={() => samples('loadSamples')}
            />{' '}
            <Sure
              ask="Clear the sample data"
              sure="This removes the samples for everyone on this site."
              yes="Clear it"
              busy={busy}
              go={() => samples('clearSamples')}
            />
          </p>
        </>
      ) : (
        <>
          <p className="quiet">
            Try the whole app in a minute with made-up requests from a gym, a software team, a business team and
            specialists. It doesn’t touch your tickets.
          </p>
          <button className="press" disabled={busy} onClick={() => samples('loadSamples')}>
            Load the sample teams
          </button>
        </>
      )}
    </section>
  );
  return (
    <main className="list">
      <h1>Did the AI build what you meant?</h1>
      <p className="lead">
        Tap the result you meant. The app runs the code an AI wrote and shows you where it does something else.
      </p>
      {!real.length && samplesPart}
      <form className="add" onSubmit={add}>
        <label htmlFor="k">Jira ticket</label>
        <input id="k" value={key} onChange={(e) => setKey(e.target.value)} placeholder="GYM-12" />
        <button disabled={busy || key.trim().length < 3}>Open ticket</button>
      </form>
      {rovo && (
        <AskRovo rovo={rovo} say="Which of my open tickets are unclear?" quiet>
          Find my unclear tickets
        </AskRovo>
      )}
      {real.length > 0 && (
        <section>
          <h2>Your tickets</h2>
          {rows(real)}
        </section>
      )}
      {real.length > 0 && samplesPart}
    </main>
  );
}

function Memory({ home, show }) {
  const [q, setQ] = useState('');
  if (!home) return <p className="quiet">Opening…</p>;
  const words = q
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 2 && !['why', 'the', 'does', 'how', 'our', 'and'].includes(w)),
    stem = (w) => w.replace(/(ing|ed|s)$/, ''),
    hit = home.decisions
      .filter((d) => words.every((w) => `${d.request} ${d.text} ${d.say} ${d.by.name}`.toLowerCase().includes(stem(w))))
      .sort((a, b) => !!b.why - !!a.why);
  return (
    <main className="list">
      <h1>Why do we do it like this?</h1>
      <p className="lead">
        Every answer is kept with the person, the day and the reason they gave. New requests are checked against them.
      </p>
      <input
        className="find"
        aria-label="Search what we meant"
        placeholder="Try: refund"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {hit.length ? (
        <ul className="memory">
          {hit.map((d) => (
            <li key={d.ticket + d.id}>
              <button onClick={() => show(d.ticket)}>
                <span>{d.text}</span>
                <b>{d.say}</b>
                {d.why && <q>{d.why}</q>}
                <small>
                  {nm(d.by)} said so on {day(d.at)}
                  {d.changed
                    ? d.changed.by.id === d.by.id
                      ? '. Changed since then, and this is the current answer'
                      : `. This is the current answer, after ${d.changed.by.name} asked for a change`
                    : ''}
                  . Request: {stop(short(d.request.split('\n')[0]))}
                  {d.sealed ? ' Sealed: AI builders can’t see this one.' : ''}
                </small>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="quiet">
          {home.decisions.length
            ? 'Nobody has decided anything about that yet.'
            : 'Nothing here yet. Your first tap will show up here.'}
        </p>
      )}
    </main>
  );
}

function Ticket({ T, act, busy, rovo, as, setAs, back, show, openIssue }) {
  const [title, ...more] = T.text.split('\n'),
    last = T.builds?.at(-1),
    shown = ['passed', 'failed'].includes(T.stage) && last && !last.stale && !(last.hunt?.found && !last.hunt.zero),
    who = T.people?.find((p) => p.id === as),
    next = T.taps.findLast?.((p) => p.sealed);
  return (
    <main className="ticketpage">
      <aside className="ticket" aria-label="The request">
        {back && (
          <button className="link back" onClick={back}>
            All requests
          </button>
        )}
        <small>
          {T.key ? (
            <button className="link" onClick={() => openIssue?.(T.key)}>
              {T.key}
            </button>
          ) : (
            T.label
          )}
          {T.author?.name && !/tracker/.test(T.label || '') ? `, from ${T.author.name}` : ''}
        </small>
        <h2 className={title.length > 110 ? 'long' : ''}>{title}</h2>
        {more.length > 0 && <p className="more">{more.join('\n').trim()}</p>}
        {!shown && (
          <ul className="taps">
            {T.taps.map((p) => (
              <li key={p.id} className={p.sealed ? 'sealed' : ''}>
                <span>{p.text}</span>
                <b>{p.say}</b>
                {p.why && <q>{p.why}</q>}
                <small>
                  {p.sealed ? (
                    <>
                      <i className="env" aria-hidden="true" />
                      Sealed by {mine(p.by) ? 'you' : p.by.name}. AI builders can’t see it.
                    </>
                  ) : (
                    <>
                      {nm(p.by)}
                      {p.own ? ', in their own words' : ''}
                      {p.changed
                        ? p.changed.by.id === p.by.id
                          ? ', who changed it later'
                          : `, after ${p.changed.by.name} asked for a change`
                        : ''}
                    </>
                  )}
                </small>
              </li>
            ))}
          </ul>
        )}
        {T.sample && (
          <div className="as">
            <label htmlFor="as">Play as</label>
            <select id="as" value={as} onChange={(e) => setAs(e.target.value)}>
              {T.people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}
        {(T.taps.length > 0 || T.builds?.length > 0) && !T.change && (
          <Sure
            ask="Clear the answers and start again"
            sure={
              T.sample
                ? 'This clears every answer on this sample.'
                : 'This clears everyone’s answers, builds and history on this ticket.'
            }
            yes="Clear them"
            busy={busy}
            go={() => act('restart')}
          />
        )}
        <History log={T.log} />
      </aside>
      <section className="work" aria-live="polite">
        {T.edited && (
          <p className="note warn">
            This ticket was edited after people answered. These answers belong to the older text. To use the new text,
            clear the answers and start again.
          </p>
        )}
        {T.stage === 'versions' ? (
          <Versions {...{ T, rovo }} />
        ) : T.stage === 'cannot' ? (
          <Cannot {...{ T, rovo }} />
        ) : T.stage === 'tap' ? (
          <Tap key={T.q.sid} {...{ T, act, busy, show, who }} />
        ) : T.stage === 'seal' ? (
          <>
            <Again {...{ T, rovo }} />
            <Seal key={T.q.sid} {...{ T, act, busy }} />
          </>
        ) : T.stage === 'change' ? (
          <Change {...{ T, act, busy, as, setAs }} />
        ) : (
          <>
            <Again {...{ T, rovo }} />
            <Build key={T.version} {...{ T, act, busy, rovo, show, next }} />
          </>
        )}
      </section>
    </main>
  );
}

// What happened to this request, and when.
function History({ log = [] }) {
  if (log.length < 2) return null;
  const line = (e) =>
    ({
      tapped: `tapped “${e.say}”`,
      wrote: `wrote “${e.say}”`,
      sealed: 'sealed an answer',
      opened: 'showed the sealed answer to the builder',
      changed: `changed ${e.was} to ${e.to}${e.asked?.length ? `, and ${e.asked.join(' and ')} agreed` : ''}`,
      settled: `said ${e.to} is right`,
      confirmed: 'confirmed the rule',
      kept: `kept ${e.was} when asked for ${e.to}`,
      passed: 'handed in work that passed',
      failed: 'handed in work that failed',
      unchecked: 'handed in work that only a person can check',
    })[e.what];
  return (
    <details className="log">
      <summary>History ({log.length})</summary>
      <ol>
        {log.map((e, i) => (
          <li key={i}>
            <b>{e.by}</b> {line(e)}
            <small>
              {new Date(e.at).toLocaleString(undefined, {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </small>
          </li>
        ))}
      </ol>
    </details>
  );
}
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
function AskRovo({ rovo, say, children, quiet }) {
  const [sent, setSent] = useState(false),
    [no, setNo] = useState(false);
  const go = async () => {
    setSent(true);
    setNo(false);
    try {
      await rovo(say);
    } catch {
      setNo(true);
    }
  };
  return (
    <div className={quiet ? 'ask side' : 'ask'}>
      <button className={quiet ? 'second' : 'press'} onClick={go}>
        {children}
      </button>
      <p className="quiet" role="status">
        {quiet && !sent && !no
          ? 'Rovo reads your open tickets and says what each one leaves open.'
          : quiet && sent && !no
            ? 'Rovo answers on the right in a few seconds. If nothing starts, make the window wider and press the button again.'
            : no
              ? `Rovo didn’t open here. Open Ask Rovo at the top, choose Meant To Be, and send: ${say}`
              : sent
                ? 'Rovo starts on the right in a few seconds. Press Confirm when it asks, and the result appears here. If nothing starts, make the window wider and press the button again.'
                : 'The result appears here when Rovo is done.'}
      </p>
    </div>
  );
}
// Someone wrote their own answer because no version was right. New versions can start from what they wrote.
function Again({ T, rovo }) {
  const own = T.taps.findLast((p) => !p.then);
  if (!own || T.sample || !rovo) return null;
  return (
    <div className="note again">
      <p>
        None of the versions did what you meant, so the app can’t check “{own.say}” by itself. Rovo can write new
        versions that start from your words.
      </p>
      <AskRovo rovo={rovo} say={`Show the ways to build ${T.key} again, starting from what we wrote`}>
        Ask Rovo for new versions
      </AskRovo>
    </div>
  );
}
function Versions({ T, rovo }) {
  return (
    <>
      <h1>No versions of this one yet.</h1>
      <p className="lead">
        An AI reads the request and writes the different ways it could be built. You then press one button and see how
        each of them behaves.
      </p>
      {rovo ? (
        <AskRovo rovo={rovo} say={`Show the ways to build ${T.key}`}>
          Ask Rovo to write them
        </AskRovo>
      ) : (
        <p className="note">
          Rovo is switched off on this site, so nothing can write them here. The sample team on the Meant To Be page
          works without it.
        </p>
      )}
    </>
  );
}
const Cannot = ({ T, rovo }) => (
  <>
    <h1>There’s nothing to choose here.</h1>
    <p className="lead">{T.note} So the app leaves it alone.</p>
    {!T.sample && rovo && (
      <AskRovo rovo={rovo} say={`Show the ways to build ${T.key}`}>
        Ask Rovo to look again
      </AskRovo>
    )}
  </>
);
// Anything that wipes other people's answers asks first.
function Sure({ ask, sure, yes, go, busy }) {
  const [open, setOpen] = useState(false);
  return open ? (
    <span className="sure" role="alert">
      {sure}{' '}
      <button
        className="link"
        disabled={busy}
        onClick={() => {
          setOpen(false);
          go();
        }}
      >
        {yes}
      </button>{' '}
      <button className="link" onClick={() => setOpen(false)}>
        Keep
      </button>
    </span>
  ) : (
    <button className="link quiet" disabled={busy} onClick={() => setOpen(true)}>
      {ask}
    </button>
  );
}

const short = (s, n = 80) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);
const stop = (s) => (/[.!?…]$/.test(s) ? s : `${s}.`);
const Against = ({ a, all, show }) =>
  all ? (
    <div className="against">
      <p>
        <b>This goes against what {mine(a.by) ? 'you' : a.by.name} already said.</b> {a.text}
      </p>
      <dl>
        <div>
          <dt>
            {mine(a.by) ? 'You' : a.by.name}, {day(a.at)}
          </dt>
          <dd>{a.say}</dd>
        </div>
        <div>
          <dt>Every version here</dt>
          <dd>{a.now}</dd>
        </div>
      </dl>
      <button className="link" onClick={() => show(a.ticket)}>
        Open that request
      </button>
    </div>
  ) : (
    <p className="against">
      In a case like this, {mine(a.by) ? 'you' : a.by.name} said <b>{stop(a.say)}</b> This one would say{' '}
      <b>{stop(a.now)}</b>
    </p>
  );
function Tap({ T, act, busy, show, who }) {
  const [hit, setHit] = useState(false),
    [mine, setMine] = useState(null),
    [own, setOwn] = useState(null),
    [ask, setAsk] = useState(false),
    [try_, setTry] = useState(false),
    still = globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
  const { ways, text, sid } = T.q,
    every = ways.every((w) => w.against),
    choose = async (w) => {
      setMine(w.key);
      await new Promise((r) => setTimeout(r, still ? 0 : 650));
      if (!(await act('tap', { sid, way: w.key }))) setMine(null);
    };
  const waiting = T.waiting && T.waiting.to.id !== (who?.id || T.me.id),
    others = (T.people || []).filter((p) => p.id !== (who?.id || T.me.id));
  return (
    <>
      <h1>
        {hit
          ? `Same request, ${COUNT[ways.length].toLowerCase()} different results. Which one did you mean?`
          : `${COUNT[ways.length]} ways to build this${T.left < T.total ? ' are left' : ''}. ${ways.length === 2 ? 'Both follow' : 'All follow'} every word.`}
      </h1>
      <p className="lead">{text}</p>
      {waiting && (
        <p className="note">
          {T.waiting.by.name} asked {T.waiting.to.name} to answer this one.
          {T.sample ? ` Choose “Play as ${T.waiting.to.name}” to answer for them.` : ''}{' '}
          <button className="link" onClick={() => act('unask')}>
            Take it back
          </button>
        </p>
      )}
      {hit ? (
        <p className="pressed">
          You pressed <b>{cap(T.action)}</b>.
        </p>
      ) : (
        <button className="press" onClick={() => setHit(true)}>
          {cap(T.action)}
        </button>
      )}
      {hit && every && <Against a={ways[0].against} all show={show} />}
      <div
        className={`ways${hit && !every && ways.some((w) => w.against) ? ' mixed' : ''}`}
        style={{ '--n': ways.length }}
      >
        {ways.map((w, i) => (
          <button
            key={w.key}
            className={`way${hit ? ' hit' : ''}${mine ? (mine === w.key ? ' me' : ' out') : ''}`}
            style={{ '--c': `var(--c${i % 4})` }}
            disabled={!hit || busy || !!mine}
            onClick={() => choose(w)}
          >
            <div className="scr">{hit ? <strong>{w.say}</strong> : <i>{cap(T.action)}</i>}</div>
            {hit && <p className="pick">I meant this</p>}
            {hit && !every && w.against && <Against a={w.against} />}
          </button>
        ))}
      </div>
      {hit && !mine && own === null && !ask && !try_ && (
        <p className="else">
          <button className="link" onClick={() => setOwn('')}>
            None of these
          </button>
          <button className="link" onClick={() => setTry(true)}>
            Try your own case
          </button>
          {others.length > 0 && !T.waiting && (
            <button className="link" onClick={() => setAsk(true)}>
              Someone else should decide
            </button>
          )}
        </p>
      )}
      {own !== null && (
        <form
          className="own"
          onSubmit={(e) => {
            e.preventDefault();
            act('words', { sid, words: own });
          }}
        >
          <input
            autoFocus
            aria-label="What should happen here?"
            placeholder="What should happen here?"
            value={own}
            onChange={(e) => setOwn(e.target.value)}
          />
          <button disabled={busy || own.trim().length < 3}>Add to the request</button>
        </form>
      )}
      {ask && (
        <div className="who">
          <p>Who should decide?</p>
          {others.map((p) => (
            <button
              key={p.id}
              disabled={busy}
              onClick={async () => {
                if (await act('ask', { to: p.id })) setAsk(false);
              }}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}
      {try_ && <OwnCase {...{ T, act, busy }} close={() => setTry(false)} />}
      {hit && <Why T={T} />}
    </>
  );
}

// Change the case yourself and watch every version answer. If they part ways, your case can become the question.
function OwnCase({ T, act, busy, close }) {
  const P = T.play,
    [f, setF] = useState(T.q.facts),
    full = Object.values(f).every((v) => v !== '' && !Number.isNaN(v)),
    ways = full ? waysFor(P.readings, { facts: f }) : [],
    same = Object.keys(f).every((k) => f[k] === T.q.facts[k]);
  const edges = (k) =>
    [
      ...new Set([
        0,
        ...P.readings
          .flatMap((r) => r.rules.flatMap((x) => x.if))
          .filter((c) => c[0] === k && typeof c[2] === 'number')
          .map((c) => c[2]),
      ]),
    ]
      .sort((a, b) => a - b)
      .filter((v) => v !== f[k] && waysFor(P.readings, { facts: { ...f, [k]: v } }).length > 1)
      .slice(0, 4);
  const name = (k) => cap(P.facts[k].replace(/ *\(?true or false\)?/i, '')),
    set = (k, v) => setF({ ...f, [k]: v }),
    split = ways.length > 1 && !same;
  return (
    <div className="owncase">
      <h3>Your own case</h3>
      <div className="fields">
        {Object.keys(P.facts).map((k) => (
          <div key={k}>
            <label>
              {name(k)}
              {typeof T.q.facts[k] === 'number' ? (
                <input
                  type="number"
                  step="any"
                  value={Number.isNaN(f[k]) ? '' : f[k]}
                  onChange={(e) => set(k, e.target.value === '' ? '' : Number(e.target.value))}
                />
              ) : (
                <select
                  value={String(f[k])}
                  onChange={(e) =>
                    set(k, P.values[k].find((v) => String(v) === e.target.value) ?? e.target.value === 'true')
                  }
                >
                  {(typeof T.q.facts[k] === 'boolean' ? [true, false] : P.values[k]).map((v) => (
                    <option key={String(v)} value={String(v)}>
                      {v === true ? 'Yes' : v === false ? 'No' : v}
                    </option>
                  ))}
                </select>
              )}
            </label>
            {typeof T.q.facts[k] === 'number' && full && edges(k).length > 0 && (
              <p className="edges">
                Try one where they differ:{' '}
                {edges(k).map((v) => (
                  <button key={v} onClick={() => set(k, v)}>
                    {v}
                  </button>
                ))}
              </p>
            )}
          </div>
        ))}
      </div>
      <ul aria-live="polite">
        {ways.map((w) => (
          <li key={w.key}>{w.say}</li>
        ))}
      </ul>
      <p className="quiet">
        {!full
          ? 'Fill in every number.'
          : ways.length === 1
            ? 'Every version agrees here, so this case doesn’t need you.'
            : `The versions give ${COUNT[ways.length].toLowerCase()} different answers here.`}
      </p>
      <p className="else">
        {P.canAdd && split && (
          <button className="second" disabled={busy} onClick={() => act('ownCase', { facts: f })}>
            Ask me about this case instead
          </button>
        )}
        <button className="link" onClick={close}>
          Close
        </button>
      </p>
    </div>
  );
}
// What the AI wrote, what it read and what it can't see.
function Why({ T }) {
  const made = new Set(T.play.readings.flatMap((r) => guesses(r, T.text).map((g) => String(g.now)))),
    mark = (s) => s.split(/(\b\d+\b)/).map((x, i) => (made.has(x) ? <mark key={i}>{x}</mark> : x)),
    any = T.q.ways.some((w) => w.means.split(/\b/).some((x) => made.has(x)));
  return (
    <details className="why">
      <summary>Why am I being asked?</summary>
      <p>
        The request doesn’t say what happens here. An AI wrote {COUNT[T.total].toLowerCase()} versions that all follow
        it, and they part ways in this case:
      </p>
      <ul>
        {T.q.ways.map((w) => (
          <li key={w.key}>
            <b>{w.say}</b> {mark(w.means)}
          </li>
        ))}
      </ul>
      {any && (
        <p>
          The AI had to assume the numbers in <mark>yellow</mark>. The request doesn’t give them.
        </p>
      )}
      {T.dropped.length > 0 && (
        <p>Left out, because it went against the request: {T.dropped.map((d) => d.name || d.id).join(', ')}.</p>
      )}
      <p className="quiet">
        {T.sample
          ? 'The AI read only this request.'
          : 'The AI read this ticket’s title and description, and what people answered on other tickets. It didn’t read comments, pages or code.'}{' '}
        A program plays the versions and checks the work, not an AI. The answer you seal is never shown to the builder.
      </p>
    </details>
  );
}

function Seal({ T, act, busy }) {
  const { q } = T,
    [no, setNo] = useState(!q.says),
    [own, setOwn] = useState(''),
    rest = q.ways.filter((w) => w.key !== q.says?.key),
    [shut, setShut] = useState(false),
    done = async (way) => {
      setShut(true);
      await new Promise((r) =>
        setTimeout(r, globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches ? 0 : 850),
      );
      if (!(await act('seal', { sid: q.sid, way }))) setShut(false);
    };
  return (
    <>
      {T.total === 1 && !T.taps.length && (
        <p className="note">This request is clear. There’s only one way to build it, so there’s nothing to choose.</p>
      )}
      <h1>
        {T.taps.length
          ? 'One more. The AI that builds it won’t see this one.'
          : 'One to check with. The AI that builds it won’t see it.'}
      </h1>
      <p className="lead">
        The builder sees your other answers, but not this one. So if its work passes, it understood you and didn’t just
        copy.
      </p>
      <div className={shut ? 'envelope shut' : 'envelope'}>
        <span className="wax" aria-hidden="true">
          <svg
            viewBox="0 0 100 100"
            width="34"
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinecap="round"
          >
            <path d="M10 50H34C52 50 46 24 66 24M34 50C52 50 46 76 66 76" />
            <circle cx="80" cy="24" r="11" fill="currentColor" stroke="none" />
            <circle cx="80" cy="76" r="8" strokeWidth="7" />
          </svg>
        </span>
        <div className="letter">
          <p>{q.text}</p>
          {!no ? (
            <>
              <b>{q.says.say}</b>
              {T.rule?.numbers
                .filter((n) => !n.set && (q.says.means.match(NUMBER) || []).includes(String(n.now)))
                .map((n) => (
                  <p key={n.from} className="because">
                    Your version says: {q.says.means} The AI assumed the {n.now}, because the request doesn’t say.
                  </p>
                ))}
              <div className="yn">
                <button className="press" disabled={busy || shut} onClick={() => done(q.says.key)}>
                  Yes, seal it
                </button>
                <button className="link" disabled={busy || shut} onClick={() => setNo(true)}>
                  No, that’s not right
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="quiet">What should happen?</p>
              {rest.length > 0 && (
                <div className="pickone">
                  {rest.map((w) => (
                    <button key={w.key} disabled={busy || shut} onClick={() => done(w.key)}>
                      {w.say}
                    </button>
                  ))}
                </div>
              )}
              <form
                className="own"
                onSubmit={(e) => {
                  e.preventDefault();
                  act('words', { sid: q.sid, words: own });
                }}
              >
                <input
                  aria-label="Write what should happen"
                  placeholder="Or write it yourself. The builder will see this"
                  value={own}
                  onChange={(e) => setOwn(e.target.value)}
                />
                <button disabled={busy || own.trim().length < 3}>Add it</button>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Change({ T, act, busy, as, setAs }) {
  const c = T.change,
    meId = as || T.me.id,
    yours = c.asks.some((p) => p.id === meId && !c.said.includes(p.id)),
    left = c.asks.filter((p) => !c.said.includes(p.id)),
    quiet = T.people.length - 1 - c.asks.length,
    askMe = left.length === 1 && mine(left[0]);
  return (
    <>
      <h1>
        {yours
          ? `${c.by.name} wants ${c.to} instead of ${c.was}. Is that still what you meant?`
          : askMe
            ? 'Only you have to be asked.'
            : `Only ${left.map((p) => p.name).join(' and ')} ${left.length > 1 ? 'have' : 'has'} to be asked.`}
      </h1>
      <p className="lead">
        {yours
          ? 'With the new number, your own example turns out differently.'
          : `${c.by.name} wants ${c.to} instead of ${c.was}. That changes ${c.broken.length === 1 ? 'one example' : `${c.broken.length} examples`} someone tapped.${quiet > 0 ? ' Nobody else is bothered.' : ''}`}
      </p>
      <ul className="flips">
        {c.broken.map((b) => (
          <li key={b.tap}>
            <span>{b.text}</span>
            <div>
              <s>{b.was}</s>
              <b>{b.now}</b>
            </div>
            <small>{mine(b.by) ? 'Your' : `${b.by.name}’s`} answer</small>
          </li>
        ))}
      </ul>
      {yours ? (
        <div className="yn">
          <button className="press" disabled={busy} onClick={() => act('reply', { yes: true })}>
            Yes, use {c.to}
          </button>
          <button className="link" disabled={busy} onClick={() => act('reply', { yes: false })}>
            No, keep {c.was}
          </button>
        </div>
      ) : (
        <p className="note">
          {T.sample ? (
            <button className="link" onClick={() => setAs(left[0].id)}>
              Answer as {left[0].name}
            </button>
          ) : (
            `${left[0].name} will see this on the ticket.`
          )}{' '}
          <button className="link" disabled={busy} onClick={() => act('cancelChange')}>
            Keep {c.was}
          </button>
        </p>
      )}
    </>
  );
}

function Build({ T, act, busy, rovo, show }) {
  const b = T.builds.at(-1),
    fresh = b && !b.stale,
    [paste, setPaste] = useState(null),
    [copied, setCopied] = useState(false),
    box = useRef(null);
  const copy = async () => {
    act('took');
    try {
      await navigator.clipboard.writeText(T.brief);
      setCopied(true);
    } catch {
      box.current?.select();
      document.execCommand?.('copy') && setCopied(true);
    }
  };
  const hand = (e) => {
    e.preventDefault();
    act('handIn', { version: T.version, outcomes: paste, by: 'Pasted in' });
  };
  const plain = b && /request alone/.test(b.by),
    late = T.outdated || [],
    again = fresh && !plain && !b.verdict.pass && !b.verdict.failedSealed,
    open = !fresh || plain || again,
    askRovo = !T.sample && rovo,
    other = !T.hasSamples && !askRovo;
  return (
    <>
      {late.length > 0 && (
        <div className="note warn" role="status">
          {late.map((x) => (
            <p key={x.id}>
              <b>{x.me ? 'You' : x.by}</b> worked from an older answer.{' '}
              {x.since.length
                ? `Since then, ${x.since
                    .slice(-3)
                    .map((e) => e.replace(/^You /, 'you '))
                    .join(', then ')}.`
                : 'The answers were given again since then.'}
            </p>
          ))}
        </div>
      )}
      {fresh ? (
        <Verdict {...{ T, b, act, busy, plain }} />
      ) : (
        <>
          <h1>{b ? 'Now it can be built again.' : 'That’s what you meant. Now it can be built.'}</h1>
          <p className="lead">
            {b
              ? 'Your answers have changed since the last build, so the builder gets a new brief.'
              : 'The builder gets the request with your examples. When its code comes back, the app runs it against them.'}
          </p>
        </>
      )}
      {open && (
        <div className="go">
          {T.hasSamples && (
            <button className="press" disabled={busy} onClick={() => act('sampleBuild')}>
              {b && !plain ? 'Let Claude build it again' : 'Let Claude build it'}
            </button>
          )}
          {askRovo && (
            <AskRovo rovo={rovo} say={`Build from the brief of ${T.key}`}>
              {again ? 'Ask Rovo to try again' : 'Ask Rovo to build it'}
            </AskRovo>
          )}
          {other && (
            <button className="press" onClick={() => setPaste(paste === null ? '' : null)}>
              Use another AI
            </button>
          )}
        </div>
      )}
      {open && !other && (
        <p className="else more">
          {T.hasSamples && !b && (
            <button className="link" disabled={busy} onClick={() => act('sampleBuild', { plain: true })}>
              Build without my answers
            </button>
          )}
          <button className="link" onClick={() => setPaste(paste === null ? '' : null)}>
            Use another AI
          </button>
        </p>
      )}
      {open && T.sample && !T.hasSamples && (
        <p className="quiet spent">
          This sample has no saved build for these answers. Copy the brief into any AI to build it.
        </p>
      )}
      {paste !== null && (
        <form className="other" onSubmit={hand}>
          <label htmlFor="brief">Give this to Claude Code, Cursor or a colleague</label>
          <textarea id="brief" ref={box} readOnly rows="9" value={T.brief} />
          <button type="button" className="second" onClick={copy}>
            {copied ? 'Copied' : 'Copy the brief'}
          </button>
          <label htmlFor="back">Paste the code that came back</label>
          <textarea
            id="back"
            rows="6"
            value={paste}
            onChange={(e) => setPaste(e.target.value)}
            placeholder="function build(x) { … }"
          />
          <button className="press" disabled={busy || !paste.trim()}>
            Run it and check
          </button>
        </form>
      )}
      {T.rule && (
        <Rule
          {...{ T, act, busy }}
          settle={!fresh}
          confirm={fresh && !plain && T.canConfirm && !b.verdict.failedSealed}
        />
      )}
      {T.against?.length > 0 && (
        <div className="note warn">
          <p>This goes against something already decided.</p>
          {T.against.map((a, i) => (
            <p key={i}>
              {a.text} {a.by.name} said on {day(a.at)}: <b>{a.say}</b>{' '}
              <button className="link" onClick={() => show(a.ticket)}>
                Open that request
              </button>
            </p>
          ))}
        </div>
      )}
    </>
  );
}

function Verdict({ T, b, act, busy, plain }) {
  const [why, setWhy] = useState(''),
    [look, setLook] = useState(false),
    guess = (T.rule?.numbers || []).filter((n) => !n.set).map((n) => n.now),
    hid = !b.verdict.pass && b.verdict.failedSealed && !plain,
    bare = T.taps.findLast((p) => !p.sealed && !p.why && !p.except && (T.sample || p.by.id === T.me.id));
  const v = b.verdict,
    text = (sid) => T.taps.find((p) => p.sid === sid);
  const word = b.rows.some((r) => r.ok === null),
    asked = v.pass && b.hunt?.found && (!b.hunt.zero || look),
    title = v.nothing
      ? 'Only a person can check this one.'
      : asked
        ? 'Every answer is right. Then the app found this.'
        : v.pass
          ? word
            ? 'What a program can check is right.'
            : b.code
              ? 'It does what you meant.'
              : 'Those results are what you meant.'
          : v.failedSealed && !v.failedOpen
            ? 'It passed what it could see, and failed what it couldn’t.'
            : 'It doesn’t do what you meant.';
  if (asked) return <Found {...{ T, b, act, busy, title }} />;
  return (
    <>
      <h1>{title}</h1>
      <p className="lead">
        {b.code
          ? `${b.by === 'Pasted in' ? 'This code was pasted in' : `${b.by.split(',')[0]} wrote this code`}${plain ? ' from the request alone' : ''}. The app ran it ${v.pass && b.hunt?.every ? `in all ${b.hunt.tried} cases there can be` : `on your examples${v.pass && b.hunt ? ` and on ${b.hunt.tried} similar cases` : ''}`}.${hid && guess.length ? ` Nobody had told it about the ${guess.join(' and the ')}, so it had to guess.` : ''}`
          : `${b.by} reported what it does in each case. A program, not an AI, compared that with your answers.`}{' '}
        {v.nothing
          ? 'You answered in your own words, and a program can’t compare those.'
          : v.pass
            ? b.hunt
              ? b.hunt.differ || b.hunt.skipped
                ? ''
                : 'It always did the same as the version you chose.'
              : 'Cases nobody answered aren’t checked.'
            : hid && !v.failedOpen
              ? 'Without the sealed one, this would have looked fine.'
              : ''}
      </p>
      <OwnTests b={b} />
      <ul className="exam">
        {[...b.rows]
          .sort((x, y) => (x.ok === false ? 0 : 1) - (y.ok === false ? 0 : 1))
          .map((r, i) => {
            const p = text(r.sid);
            if (!p) return null;
            return (
              <li
                key={r.tap}
                className={(r.ok === null ? 'open' : r.ok ? 'ok' : 'no') + (r.sealed ? ' env-row' : '')}
                style={{ '--i': i }}
              >
                <div>
                  <small>
                    {r.sealed ? (
                      <>
                        <i className="env" aria-hidden="true" />
                        The sealed one
                      </>
                    ) : (
                      nm(p.by)
                    )}
                  </small>
                  <span>{p.text}</span>
                  {r.ok === false ? (
                    <>
                      <p>
                        You said <b>{p.say}</b> It did <b className="bad">{r.say}</b>
                      </p>
                      {r.got && !(hid && guess.length) && (T.sample || p.by.id === T.me.id) && (
                        <button className="link small" disabled={busy} onClick={() => act('fine', { tap: p.id })}>
                          Accept it anyway
                        </button>
                      )}
                    </>
                  ) : (
                    <p>
                      <b>{p.say}</b>
                      {p.why && <q>{p.why}</q>}
                      {r.ok === null && ' Written in someone’s own words, so a person has to check it.'}
                    </p>
                  )}
                </div>
                <em>{r.ok === null ? 'Check by hand' : r.ok ? 'Right' : 'Wrong'}</em>
              </li>
            );
          })}
      </ul>
      {v.pass && b.hunt?.zero && b.hunt.found && (
        <p className="quiet zero">
          Cases with a zero in them, such as someone who paid nothing, are the only ones where it says something else.{' '}
          <button className="link" onClick={() => setLook(true)}>
            Look at one
          </button>
        </p>
      )}
      {v.pass && b.hunt?.skipped > 0 && !b.hunt.found && (
        <p className="quiet zero">
          In {b.hunt.skipped} {b.hunt.skipped > 1 ? 'cases' : 'case'} it does something else, and you already said
          that’s fine or can’t come up.{' '}
          <button className="link" disabled={busy} onClick={() => act('lookAgain')}>
            Look again
          </button>
        </p>
      )}
      {b.code && (
        <details className="code">
          <summary>See the code</summary>
          <pre>{b.code}</pre>
        </details>
      )}
      {hid && guess.length > 0 && (
        <>
          <div className="go">
            <button className="press" disabled={busy} onClick={() => act('settle')}>
              {guess.length > 1 ? 'Those are right. Tell the builder' : `${guess[0]} is right. Tell the builder`}
            </button>
            <button className="link" disabled={busy} onClick={() => act('unseal')}>
              Show the sealed one instead
            </button>
          </div>
        </>
      )}
      {hid && !guess.length && (
        <div className="go">
          <button className="press" disabled={busy} onClick={() => act('unseal')}>
            Show it to the builder
          </button>
          <p className="quiet">
            {T.canSealAgain
              ? 'You’ll seal a new one for the next try.'
              : 'There’s no other case left to seal after this.'}
          </p>
        </div>
      )}
      {v.pass && b.code && !plain && <Keep T={T} />}
      {v.pass && bare && (
        <form
          className="reason"
          onSubmit={(e) => {
            e.preventDefault();
            act('because', { tap: bare.id, why }).then((t) => t && setWhy(''));
          }}
        >
          <label htmlFor="because">Why “{bare.say}”</label>
          <div>
            <input
              id="because"
              value={why}
              maxLength="200"
              onChange={(e) => setWhy(e.target.value)}
              placeholder="Write it once, so nobody has to ask again"
            />
            <button className="second" disabled={busy || why.trim().length < 3}>
              Keep the reason
            </button>
          </div>
        </form>
      )}
    </>
  );
}

// An AI that misread the request usually writes tests that expect the same mistake. So its tests pass, and nobody notices.
function OwnTests({ b }) {
  const o = b.own;
  if (!o || (b.verdict.pass && !o.against)) return null;
  const who = b.by === 'Pasted in' ? 'The AI' : b.by.replace(/ Sonnet.*/, '');
  return (
    <div className="note own">
      <p>
        {who} also wrote {o.total} {o.total > 1 ? 'tests' : 'test'} for its own code.{' '}
        <b>
          {o.passed === o.total
            ? o.total > 1
              ? `All ${o.total} pass.`
              : 'It passes.'
            : `${o.passed} of ${o.total} pass.`}
        </b>{' '}
        {o.against
          ? `${o.against === 1 ? 'One of them expects' : `${o.against} of them expect`} something you didn’t mean.`
          : 'None of them noticed.'}
      </p>
      {o.example && (
        <details>
          <summary>See {o.against > 1 ? 'one of those tests' : 'that test'}</summary>
          <p>{o.example.text}</p>
          <p>
            Its test expects <b className="bad">{o.example.says}</b>
          </p>
          <p>
            You meant <b>{o.example.meant}</b>
          </p>
        </details>
      )}
    </div>
  );
}

// The answers as ordinary tests, for the team's real code.
function Keep({ T }) {
  const [language, setLanguage] = useState('js'),
    [copied, setCopied] = useState(false),
    box = useRef(null),
    code = asTests({ key: T.key, text: T.text, answers: T.taps, edges: T.edges }, language);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      box.current?.select();
      if (document.execCommand?.('copy')) setCopied(true);
    }
  };
  return (
    <details className="code keep">
      <summary>Keep your answers as tests</summary>
      <p>
        They come from people, not from the AI that wrote the code. Put them next to your real code, and a later change
        can’t quietly undo what you meant.
      </p>
      <div className="keepbar">
        <label htmlFor="lang">Language</label>
        <select
          id="lang"
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value);
            setCopied(false);
          }}
        >
          {LANGUAGES.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <button className="second" onClick={copy}>
          {copied ? 'Copied' : 'Copy the tests'}
        </button>
      </div>
      <textarea ref={box} readOnly rows="12" aria-label="Tests" value={code} />
    </details>
  );
}

// The code passed, but in some case nearby it does something else than the version people chose. Which one did they mean?
function Found({ T, b, act, busy, title }) {
  const { found: f, tried, differ } = b.hunt,
    [pick, setPick] = useState(null),
    still = globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches,
    who = b.by === 'Pasted in' ? 'The code' : b.by.replace(/ Sonnet.*/, '') + '’s code';
  const choose = async (p) => {
      setPick(p);
      await new Promise((r) => setTimeout(r, still ? 0 : 650));
      if (!(await act('found', { pick: p }))) setPick(null);
    },
    card = (p, c, label, say, off) => (
      <button
        className={'way hit' + (pick ? (pick === p ? ' me' : ' out') : '')}
        style={{ '--c': `var(--c${c})` }}
        disabled={busy || !!pick || off}
        onClick={() => choose(p)}
      >
        <small className="whose">{label}</small>
        <div className="scr">
          <strong>{say}</strong>
        </div>
        <p className="pick">{off ? 'It gives no full answer' : 'I meant this'}</p>
      </button>
    );
  return (
    <>
      <h1>{title}</h1>
      <p className="lead">
        It ran {who === 'The code' ? 'the code' : who}{' '}
        {b.hunt.every ? `in all ${tried} cases there can be` : `on ${tried} cases like yours`}. In {differ} of them it
        doesn’t do what your version does. Here’s the nearest one.
      </p>
      <OwnTests b={b} />
      <div className="foundcase">
        <p>{f.base}</p>
        {f.change.map((c) => (
          <p key={c.name} className="swap">
            {typeof c.now === 'boolean' ? (
              <b>
                {c.now ? 'This time ' : 'This time it’s not true that '}
                {c.name}.
              </b>
            ) : (
              <>
                <b>
                  But {c.name}: {c.now}
                </b>{' '}
                <s>{c.was}</s>
              </>
            )}
          </p>
        ))}
      </div>
      <div className="ways" style={{ '--n': 2 }}>
        {card('mine', 0, 'The version you chose', f.say)}
        {card('code', 1, who, f.did, !f.complete)}
      </div>
      {!pick && (
        <p className="else">
          <button className="link" disabled={busy} onClick={() => act('found', { pick: 'never' })}>
            This case can never come up
          </button>
        </p>
      )}
      <details className="code">
        <summary>See the code</summary>
        <pre>{b.code}</pre>
      </details>
    </>
  );
}

function Rule({ T, act, busy, settle, confirm }) {
  const [v, setV] = useState({});
  useEffect(() => setV({}), [T.rev]);
  const ns = T.rule.numbers,
    cell = (line, k) => (
      <p key={k}>
        {line.split(new RegExp(`(${NUMBER.source})`)).map((part, i) => {
          const n = ns.find((x) => String(x.now) === part);
          return n ? (
            <input
              key={i}
              type="number"
              min="0"
              step="any"
              className={n.set ? 'set' : ''}
              aria-label={n.set ? `Number, ${part}` : `Guessed number, ${part}`}
              disabled={busy}
              value={v[n.from] ?? n.now}
              onChange={(e) => setV({ ...v, [n.from]: e.target.value })}
            />
          ) : (
            part
          );
        })}
      </p>
    );
  const dirty = ns.filter((n) => v[n.from] !== undefined && v[n.from] !== '' && Number(v[n.from]) !== n.now);
  return (
    <div className="rule">
      <h3>What that means as a rule</h3>
      {T.rule.lines.map(cell)}
      {ns.length > 0 && (
        <p className="quiet">
          {ns.every((n) => n.set)
            ? `Your team confirmed the ${ns.map((n) => n.now).join(' and the ')}.`
            : `The request never said ${ns
                .filter((n) => !n.set)
                .map((n) => n.now)
                .join(
                  ' or ',
                )}. The AI assumed it, and ${T.stage === 'passed' ? 'the code uses it too' : 'whoever builds this will have to guess'}.`}{' '}
          Anyone can suggest another number.
        </p>
      )}
      {settle && !dirty.length && ns.some((n) => !n.set) && (
        <button className="second" disabled={busy} onClick={() => act('settle')}>
          {ns.filter((n) => !n.set).length > 1 ? 'Those are right' : `${ns.find((n) => !n.set).now} is right`}
        </button>
      )}
      {dirty.map((n) => (
        <button
          key={n.from}
          className="second"
          disabled={busy}
          onClick={() => act('number', { from: n.from, to: v[n.from] })}
        >
          Change {n.now} to {v[n.from]}
        </button>
      ))}
      {confirm && !dirty.length && (
        <button className="second" disabled={busy} onClick={() => act('ruleRight')}>
          This is the rule. Tell the builder
        </button>
      )}
      {T.ruleOk && <p className="quiet">{nm(T.ruleOk.by)} confirmed this rule, so the builder gets it.</p>}
    </div>
  );
}
