# For judges

## Install it

**[Install Meant To Be](https://developer.atlassian.com/console/install/47f4286d-6594-4d28-a9fe-5981a9e7e653?signature=AYABeLo%2FzRJ4LOhkQ%2BzF87%2F4hLAAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBA6hTAYU5coIP0SeZtBdmtgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDE9by7QFoYYCUwFL2AIBEIA78AmzTKrT6SIrPOFASwI3YGIl2HRF7tHUb%2BpoVWLOJXDAhw%2FjSpaiBn%2F5TttzNbo%2BknyKm1EH6D%2BJYnAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF%2FzNh4l902j9EvVU%2FHSt%2BtAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMjgB3HJ5iwC4g9IO6AgEQgDv9YC7VnQpjzj9z9EojMxVWbIRGG0rcw1w4rLbikICsmYIxz56CkLuQkNQeETFC1eHMEcVPK3me8wP9ZwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZwyCrO%2FnTRVesS9GOKne20AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzY7qn%2FlzDIwuC%2FGH8CARCAO66LhDYNcbbBLkTr6XrRjI47t4zfrhYC9J6pNswoG4a7iOi7rGTawU9T%2BkoXZacst2j2xBguymil%2FLjVAgAAAAAMAAAQAAAAAAAAAAAAAAAAAN6vqfIgr40j7%2BOd8rhwvYX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADL3BX1V%2FNXPWZw9kZrRPHbEOhd9LuTxrzULHJhlCZCNA%2FasuETKoNSEJcd4TjQKNslUc9g4h9NY6OH%2BpKFoxnsEkfI%3D&product=jira)** on any Jira Cloud site where you're a site administrator. No site? [Atlassian gives you a free one](https://www.atlassian.com/try/cloud/signup?bundle=jira-software&edition=free). The app needs no key and no setup.

## Three minutes

Open **Apps > Meant To Be** in Jira. If Jira asks to **allow access**, say yes: the app reads tickets and never changes them. The samples work without Rovo.

| Do this | What you'll see |
| --- | --- |
| Press **Load the sample teams** and open "Let guests cancel a booking" | One button |
| Press **Cancel booking** | Four versions of the same request, and four different results |
| Tap **I meant this** under "Your £80 is not refunded" | One more answer, about to be sealed |
| **Yes, seal it**, then **Let Claude build it** | Claude's code is right where it could see the answer and wrong where it couldn't. All 6 of its own tests pass |
| **48 is right. Tell the builder**, then build again | It does what was meant |
| Open "Managers should approve expenses over £500". Tap "Accepted. No approval needed." twice, seal, build | **Every answer is right. Then the app finds Jay** |

In the samples, Claude Sonnet 5.6 wrote the versions and the code beforehand, and they're saved so that everyone sees the same thing. The app really runs that code each time. On your own tickets, Rovo writes both while you watch.

With another minute:

- **A real ticket.** "Hide the Share With field" has 1,013 votes on Atlassian's own tracker. See who gets to read Hal's question about his salary.
- **Your own ticket.** Type its number, press **Ask Rovo to write them**, answer, then **Ask Rovo to build it**.
- **What we meant.** Search for "refund" to see who decided it, when and why.

**With your own AI.** Claude Code and other AIs can use the app through Atlassian MCP. [Four steps](README.md#use-it-from-claude-code-or-another-ai), and [what happened when we did it on a real library](evidence/real-project/README.md).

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
| Claude Code used it on a real library, and matched every answer at the first try | [`evidence/real-project/`](evidence/real-project/README.md) |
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
- For work inside a bigger project, it compares the results the AI reports. It doesn't run the project.
- We used the MCP tools from Claude Code on one real project. We haven't tried them from Cursor.
