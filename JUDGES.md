# For judges

## Three minutes

Open **Apps > To the Letter** in Jira. If Jira asks to **allow access**, say yes: the app reads tickets and never changes them. The samples work without Rovo.

| Do this | What you'll see |
| --- | --- |
| Press **Load the sample teams** and open "Let guests cancel a booking" | One button |
| Press **Cancel booking** | Four versions of the same request, and four different results |
| Tap **I meant this** under "Your £80 is not refunded" | One more answer, about to be sealed |
| **Yes, seal it**, then **Let Claude build it** | Claude's code is right where it could see the answer and wrong where it couldn't. All 6 of its own tests pass |
| **48 is right. Tell the builder**, then build again | It does what was meant |
| Open "Managers should approve expenses over £500". Tap "Accepted. No approval needed." twice, seal, build | **Every answer is right. Then the app finds Raj** |

In the samples, Claude Sonnet 5.6 wrote the versions and the code beforehand, and they're saved so that everyone sees the same thing. The app really runs that code each time. On your own tickets, Rovo writes both while you watch.

With another minute:

- **A real ticket.** "Hide the Share With field" has 1,013 votes on Atlassian's own tracker. See who gets to read Hal's question about his salary.
- **Your own ticket.** Type its number, press **Ask Rovo to write them**, answer, then **Ask Rovo to build it**.
- **What we meant.** Search for "refund" to see who decided it, when and why.

**No Jira at hand?** Run `npm ci && npm run try` and open http://localhost:8790. It's the same app with the same samples, without Rovo and your own tickets.

## Where each criterion shows

| Criterion | In the app | In the code |
| --- | --- | --- |
| Technological implementation | AI code runs inside Forge and is compared with your version in up to 1,500 cases | [`src/run.js`](src/run.js) runs it, [`src/core.js`](src/core.js) searches (`hunt`), [`src/service.js`](src/service.js) keeps two people from overwriting each other, [`manifest.yml`](manifest.yml) has the Rovo agent and MCP tools |
| Design | One question on each screen. It uses Atlassian's colors and follows Jira's light or dark setting | [`ui/app.jsx`](ui/app.jsx). [`dev/shots.mjs`](dev/shots.mjs) plays the whole app in light, dark and phone size and checks 130 things in each |
| Potential impact | The real ticket | [`evidence/real-tickets/`](evidence/real-tickets) |
| Idea | The sealed answer, the search, and the AI's own tests next to them | `hunt` in [`src/core.js`](src/core.js), `seal` and `theirTests` in [`src/service.js`](src/service.js) |

## Every claim and its proof

| Claim | Run this |
| --- | --- |
| In 15 of 36 real tickets, three AIs built different things | `node dev/real-tickets-score.mjs show` |
| 9, 31, 45, then 63 of 75 right | `node dev/hunt-test.mjs` |
| 28 of 30 wrong programs passed all of the AI's own tests | `node dev/own-tests.mjs evidence/code` |
| 270 cheating programs and 830 planted mistakes, and none gets through | `node dev/hard-tests.mjs` |
| AI code can't reach anything outside itself | `npm test`, "code can’t reach anything outside itself, whatever it tries" |
| The answers you keep as tests work outside Jira | `npm test`, "the tests people take home pass for the right program and fail for the wrong one, in JavaScript and Python" |
| It works on published code, not only on code written for it | `evidence/packages/check.mjs` runs date-fns 2.8.1, 2.15.0, 3.1.0 and 3.2.0 from npm |
| No answer to an AI gives the sealed one away | `npm test`, "no answer to an AI agent gives the sealed example away" |
| A right program is never questioned, in 1,000 made-up rules | `npm test`, "a program that follows the rule never raises a question" |

`npm run numbers` runs the first four together. None of them needs an AI or an account.

## If something looks wrong

| You see | Try |
| --- | --- |
| Answers somebody else gave in the samples | **Start the samples again**, under the list |
| Rovo doesn't answer | The samples don't need it. On your own ticket, **Use another AI** gives you the text to paste |
| "Jira is too busy to answer right now" | Wait a minute. Nothing was lost |
| "No choice needed" on your ticket | It has nothing that changes from case to case, such as a new wording. Try one with a rule, a limit or a permission |

## What it doesn't do

- It checks the rule, not a whole finished product. The code is one small function.
- We chose the 75 meanings ourselves, and an AI chose the cases for the 36 real tickets.
- We have used the MCP tools' actions through Rovo. We haven't tried them from Claude Code or Cursor yet.
