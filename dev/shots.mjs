// Plays the whole demo in a real browser, checks each step, and saves pictures. node dev/shots.mjs <folder> [dark|phone]
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { TABLES } from '../src/samples-data.js';
import { play } from '../src/core.js';
const [out, mode = 'light'] = process.argv.slice(2),
  dir = mkdtempSync(join(tmpdir(), 'letter-')),
  port = 9300 + Math.floor(Math.random() * 600),
  chrome = spawn(
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ['--headless=new', '--user-data-dir=' + dir, '--no-first-run', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: 'ignore' },
  ),
  sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
  pend = {},
  errs = [];
let ws,
  id = 0,
  pass = 0,
  fail = 0;
const ok = (n, c, x) => {
    c ? pass++ : (fail++, console.log('FAIL', n, x ?? ''));
  },
  call = (method, params = {}) =>
    new Promise((r) => {
      pend[++id] = r;
      ws.send(JSON.stringify({ id, method, params }));
    }),
  ev = async (f, ...a) => {
    const r = await call('Runtime.evaluate', {
      expression: `(${f})(...${JSON.stringify(a)})`,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails) console.log('EVAL', r.exceptionDetails.exception?.description?.slice(0, 200));
    return r.result?.value;
  };
const click = async (t, wait = 250) => {
    const hit = await ev((t) => {
      const b = [...document.querySelectorAll('button')]
        .filter((b) => !b.disabled && b.offsetParent)
        .find((b) => b.textContent.trim().includes(t));
      if (!b) return false;
      b.click();
      return true;
    }, t);
    ok(`button “${t}”`, hit);
    await sleep(wait);
  },
  h = () => ev(() => document.querySelector('h1').textContent),
  txt = () => ev(() => document.body.innerText);
const type = (sel, v) =>
  ev(
    (sel, v) => {
      const e = document.querySelector(sel),
        p =
          e.tagName === 'SELECT'
            ? HTMLSelectElement
            : e.tagName === 'TEXTAREA'
              ? HTMLTextAreaElement
              : HTMLInputElement;
      Object.getOwnPropertyDescriptor(p.prototype, 'value').set.call(e, v);
      e.dispatchEvent(new Event(e.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    },
    sel,
    v,
  );
const W = mode === 'phone' ? 390 : 1280,
  shot = async (n) => {
    await sleep(420);
    const wide = await ev(() => document.documentElement.scrollWidth - innerWidth);
    ok(`${n} fits the screen`, wide <= 0, wide);
    const H = await ev(() => document.documentElement.scrollHeight);
    const r = await call('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: W, height: Math.min(Math.max(H, 700), 2200), scale: 1 },
    });
    writeFileSync(`${out}/${mode}-${n}.png`, Buffer.from(r.data, 'base64'));
  };
try {
  let tab;
  for (let i = 0; i < 80 && !tab; i++) {
    await sleep(120);
    try {
      tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
    } catch {}
  }
  ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) pend[m.id]?.(m.result || {});
    else if (m.method === 'Runtime.exceptionThrown')
      errs.push(m.params.exceptionDetails.exception?.description?.slice(0, 300));
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error')
      errs.push(
        m.params.args
          .map((a) => a.value || a.description)
          .join(' ')
          .slice(0, 300),
      );
  };
  await call('Runtime.enable');
  await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride', {
    width: W,
    height: 800,
    deviceScaleFactor: 1,
    mobile: mode === 'phone',
  });
  if (mode === 'dark')
    await call('Page.addScriptToEvaluateOnNewDocument', {
      source: `document.addEventListener('DOMContentLoaded',()=>{const h=document.documentElement;h.dataset.colorMode='dark';for(const [k,v] of Object.entries({'--ds-text':'#cecfd2','--ds-text-subtle':'#a9abaf','--ds-border':'#e3e4f221','--ds-surface-sunken':'#18191a','--ds-surface-raised':'#242528','--ds-background-neutral':'#ceced912','--ds-link':'#669df1'}))h.style.setProperty(k,v)})`,
    });
  await call('Page.navigate', { url: 'http://127.0.0.1:8793/index.html' });
  await sleep(700);
  ok('empty start explains itself', (await txt()).includes('Load the sample teams'));
  await click('Load the sample teams');
  await shot('1-list');
  await click('Let guests cancel');
  ok('four ways', (await h()).startsWith('Four ways'));
  await click('Cancel booking');
  ok('four results', (await h()).includes('four different results'));
  await shot('2-ways');
  await click('Try your own case', 200);
  ok(
    'own case opens with this case',
    (await txt()).includes('The versions give four different answers here'),
    (await txt()).slice(-700),
  );
  await type('.owncase input', '200');
  await sleep(150);
  ok('own case updates at once', (await txt()).includes('Every version agrees here'));
  ok('no button for a case that settles nothing', !(await txt()).includes('Ask me about this case instead'));
  ok('offers the edges', await ev(() => !!document.querySelector('.edges button')));
  await ev(() => [...document.querySelectorAll('.edges button')].find((b) => b.textContent === '24').click());
  await sleep(150);
  ok('an edge splits the versions', /different answers here/.test(await txt()));
  await shot('2b-own');
  await click('Close', 150);
  await ev(() => {
    document.querySelector('details.why').open = true;
  });
  ok('says why it asks', (await txt()).includes('never shown to the builder'));
  ok(
    'marks the guessed numbers',
    await ev(() => [...document.querySelectorAll('.why mark')].some((m) => m.textContent === '48')),
  );
  await shot('2c-why');
  await ev(() => {
    document.querySelector('details.why').open = false;
  });
  await click('is not refunded', 1100);
  ok('asks for one to seal', (await h()).includes('won’t see'));
  await shot('3-seal');
  await click('Yes, seal it', 1100);
  ok('ready to build', (await h()).includes('can be built'));
  await shot('4-build');
  await click('Build without my answers', 400);
  ok('request alone fails', (await h()).includes('doesn’t do what you meant'), await h());
  await shot('5-request-alone');
  await click('Let Claude build it', 500);
  ok('fails only what it couldn’t see', (await h()).includes('failed what it couldn’t'), await h());
  ok('names the missing number', (await txt()).includes('Nobody had told it about the 48'));
  ok('shows real code', await ev(() => document.querySelector('.code pre').textContent.includes('=>')));
  await ev(() => {
    document.querySelector('.code').open = true;
  });
  await sleep(900);
  await shot('6-failed');
  await click('48 is right. Tell the builder', 500);
  ok(
    'back to building, still sealed',
    (await h()) === 'Now it can be built again.' && (await txt()).includes('AI builders can’t see it'),
    await h(),
  );
  await click('Let Claude build it', 500);
  ok('second try passes', (await h()).includes('does what you meant'), await h());
  await sleep(900);
  await type('#because', 'We can’t refill the room that late');
  await sleep(120);
  await click('Keep the reason', 400);
  ok('keeps the reason', (await txt()).includes('We can’t refill the room that late'));
  await shot('7-passed');
  await type('#as', 'sample-omar');
  await sleep(150);
  await type('.rule input', '24');
  await sleep(150);
  await click('Change 48 to 24', 400);
  ok('only Grace is asked', (await h()) === 'Only Grace has to be asked.', await h());
  await shot('8-change');
  await click('Answer as Grace', 300);
  ok('Grace is asked in plain words', (await h()).includes('Omar wants 24 instead of 48'));
  await shot('8b-grace');
  await click('Yes, use 24', 400);
  await click('Use another AI', 200);
  await click('Copy the brief', 400);
  ok('no warning for a fresh brief', !(await txt()).includes('worked from an older answer'));
  ok('explains why there is no saved build', (await txt()).includes('no saved build for these answers'));
  await type('.rule input', '36');
  await sleep(150);
  await click('Change 24 to 36', 400);
  ok(
    'says the copied brief is old',
    (await txt()).includes('worked from an older answer'),
    (await txt()).slice(0, 900),
  );
  await ev(() => {
    document.querySelector('details.log').open = true;
  });
  ok('history names the change', (await txt()).includes('changed 48 to 24'));
  await shot('8c-recall');
  await click('All requests', 300);
  await click('Cancelling should be painless', 400);
  const act = await ev(() => document.querySelector('.press').textContent);
  await click(act, 500);
  ok(
    'clash shown with a name',
    (await txt()).includes('goes against what Grace already said'),
    (await txt()).slice(0, 700),
  );
  await shot('9-clash');
  await click('What we meant', 400);
  await type('.find', 'why refund');
  await sleep(200);
  ok('why finds the tap', (await txt()).includes('is not refunded'));
  ok('with the reason', (await txt()).includes('refill the room'));
  await shot('10-why');
  await type('.find', 'parking');
  await sleep(200);
  ok('why admits it has nothing', (await txt()).includes('Nobody has decided anything'));
  await click('Requests', 300);
  await ev(() =>
    [...document.querySelectorAll('button')].find((b) => /Let guests cancel a booking/.test(b.textContent)).click(),
  );
  await sleep(400);
  await click('Use another AI', 200);
  await type(
    '#back',
    JSON.stringify(
      Object.fromEntries(['s1', 's2', 's3', 's4', 's5', 's6'].map((k) => [k, { cancelled: false, refund: 'none' }])),
    ),
  );
  await sleep(150);
  await click('Run it and check', 500);
  ok('wrong work from another AI fails', /doesn’t do what you meant/.test(await h()), await h());
  ok(
    'and it can be fixed',
    /Use another AI|Show it to the builder|Tell the builder/.test(await txt()),
    (await txt()).slice(0, 900),
  );
  await click('All requests', 300);
  for (const [team, first] of [
    ['Software team', 'Lock the account'],
    ['Business team', 'Managers should approve'],
    ['More examples', 'vaccine fridge'],
  ]) {
    await click(team, 200);
    ok(team + ' has its requests', (await txt()).includes(first));
    if (team !== 'Business team') await shot('11-' + team.split(' ')[0].toLowerCase());
    await click(first, 300);
    const go = await ev(() => document.querySelector('.press').textContent);
    await click(go, 200);
    await shot('12-' + team.split(' ')[0].toLowerCase());
    await ev(() => document.querySelector('.way').click());
    await sleep(1000);
    for (let i = 0; i < 4 && !(await txt()).includes('Now it can be built'); i++) {
      const next = await ev(() => {
        const b = [...document.querySelectorAll('.press, .letter .press')].find((b) => !b.disabled);
        b?.click();
        return b?.textContent;
      });
      await sleep(900);
      await ev(() => document.querySelector('.way.hit')?.click());
      await sleep(900);
    }
    ok(team + ' gets to a build', (await txt()).includes('Now it can be built'), (await txt()).slice(0, 400));
    await click('Let Claude build it', 500);
    if (/doesn’t do what you meant/.test(await h()))
      ok(team + ' can try again', /Use another AI|Show it to the builder|Tell the builder/.test(await txt()));
    ok(
      team + ' build is checked',
      /does what you meant|failed what it couldn’t|doesn’t do what you meant/.test(await h()),
      await h(),
    );
    await click('All requests', 300);
  }
} catch (e) {
  fail++;
  console.log('STOPPED', e.message);
}
{
  const T = TABLES.expenses.table,
    rd = T.readings.find((r) => r.id === 'B'),
    keys = Object.fromEntries(T.situations.map((x) => [x.id, play(rd, x).key]));
  await ev(async (keys) => {
    const s = globalThis.__service,
      id = 'expenses';
    let v = await s.open({ id });
    if (v.taps.length) v = await s.restart({ id, rev: v.rev });
    for (let k = 0; k < 9 && ['tap', 'seal'].includes(v.stage); k++)
      v = await s[v.stage]({ id, rev: v.rev, sid: v.q.sid, way: keys[v.q.sid] });
  }, keys);
  await click('Requests', 300);
  await click('Business team', 200);
  await ev(() => [...document.querySelectorAll('.rows button')].find((b) => /approve/i.test(b.textContent)).click());
  await sleep(400);
  await click('Let Claude build it', 700);
  ok('the app finds what every answer missed', (await h()).includes('Then the app found this'), await h());
  await shot('11-found');
  await click('Requests', 300);
  ok('the list says there is one more question', (await txt()).includes('One more question'));
  await click('Start here', 200);
  ok(
    'the two best samples come first',
    await ev(() => {
      const r = [...document.querySelectorAll('.rows')].at(-1).innerText;
      return (
        r.indexOf('cancel a booking') < r.indexOf('approve expenses') &&
        r.indexOf('approve expenses') < r.indexOf('painless')
      );
    }),
  );
  await ev(() => [...document.querySelectorAll('.rows button')].find((b) => /approve/i.test(b.textContent)).click());
  await sleep(400);
  await ev(() => document.querySelectorAll('.way.hit')[0].click());
  await sleep(1200);
  ok('the answer joins the check', (await h()).includes('doesn’t do what you meant'), await h());
  await shot('12-found-failed');
  await click('Let Claude build it', 700);
  ok('the next code does it', (await h()).includes('does what you meant'), await h());
  ok('and says how many cases it tried', /on \d+ similar cases/.test(await txt()));
  await shot('13-found-passed');
}
{
  // The real ticket, JSDCLOUD-10908: who can see Hal's question about his salary?
  await click('Requests', 300);
  await click('Start here', 200);
  await ev(() => [...document.querySelectorAll('.rows button')].find((b) => /Share With/.test(b.textContent)).click());
  await sleep(400);
  ok('the real ticket names no made-up author', !/tracker, from/.test(await txt()));
  await click('Create request', 900);
  ok(
    'the real ticket has three different results',
    (await ev(() => document.querySelectorAll('.way').length)) === 3,
    await txt(),
  );
  await shot('14-real');
  await ev(() => document.querySelector('.way .pick, .way button, button.way').click());
  await sleep(1200);
  await click('Yes, seal it', 900);
  await click('Let Claude build it', 700);
  ok(
    'the app finds the case the real ticket never mentions',
    (await h()).includes('Then the app found this'),
    await h(),
  );
  ok(
    'a yes or no reads as a sentence',
    (await txt()).includes('This time it’s not true that the Share with field is hidden.'),
  );
  await shot('15-real-found');
  await ev(() => document.querySelectorAll('.way.hit')[0].click());
  await sleep(1200);
  await click('Let Claude build it', 700);
  await click('This case can never come up', 700);
  ok('the real ticket ends well', (await h()).includes('does what you meant'), await h());
}
{
  // Somebody said "all the money back" on one request. On the next one, only some versions go against that.
  const T = TABLES.painless.table,
    keys = Object.fromEntries(T.situations.map((x) => [x.id, play(T.readings[0], x).key]));
  await ev(async (keys) => {
    const s = globalThis.__service;
    for (const id of ['booking', 'painless']) {
      let v = await s.open({ id });
      if (v.taps.length) v = await s.restart({ id, rev: v.rev });
      if (id === 'painless')
        for (let k = 0; k < 9 && ['tap', 'seal'].includes(v.stage); k++)
          v = await s[v.stage]({ id, rev: v.rev, sid: v.q.sid, way: keys[v.q.sid] });
    }
  }, keys);
  await click('Requests', 300);
  await click('Start here', 200);
  await ev(() =>
    [...document.querySelectorAll('.rows button')].find((b) => /cancel a booking/.test(b.textContent)).click(),
  );
  await sleep(400);
  await click('Cancel booking', 900);
  const cards = await ev(() =>
    [...document.querySelectorAll('.way')].map((w) => [
      Math.round(w.querySelector('.scr').getBoundingClientRect().height),
      w.querySelector('.against')?.textContent || '',
    ]),
  );
  ok('only some versions carry the warning', cards.some((c) => c[1]) && cards.some((c) => !c[1]), cards);
  ok(
    'the warnings read as sentences',
    cards.every((c) => !c[1] || /^In a case like this, .+ said .+[.!?] This one would say .+[.!?]$/.test(c[1].trim())),
    cards,
  );
  if (mode !== 'phone') ok('the colored parts line up', new Set(cards.map((c) => c[0])).size === 1, cards);
  await shot('16-mixed');
}
ok('no errors in the page', errs.length === 0, errs.slice(0, 3));
console.log(mode, `${pass} passed, ${fail} failed`);
ws?.close();
chrome.kill();
await sleep(300);
rmSync(dir, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
