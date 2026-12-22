# Meant To Be

**Claude's code passed every check, and all six of its own tests. Then this app found Jay.**

The ticket said "Managers should approve expenses over £500." Jay claims a £750 flight while his manager is on holiday. In the version the team chose, it waits. Claude's code sends it to another manager. The ticket never said which, so Claude decided alone, and one of its own tests expects that same choice. Nobody would have known. The app found it and asks.

![The app shows Jay's case: the version you chose waits, and Claude's code sends it to another manager](docs/found.png)

This Jira app **runs the code an AI wrote**, compares it with what the person who asked really meant, and shows the nearest case where the two part ways. Nobody has to write a specification or read code. You tap the result you meant.

In [Atlassian's 2026 developer survey](https://www.atlassian.com/teams/software-development/state-of-developer-experience-2026), 49% of developers spend four or more hours a week reviewing AI output and correcting prompts. 65% say they spend time on [AI work that missed the original intent](https://infoq.com/news/2026/10/atlassian-devex-2026).

**[Install it on your Jira site](https://developer.atlassian.com/console/install/47f4286d-6594-4d28-a9fe-5981a9e7e653?signature=AYABeLo%2FzRJ4LOhkQ%2BzF87%2F4hLAAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBA6hTAYU5coIP0SeZtBdmtgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDE9by7QFoYYCUwFL2AIBEIA78AmzTKrT6SIrPOFASwI3YGIl2HRF7tHUb%2BpoVWLOJXDAhw%2FjSpaiBn%2F5TttzNbo%2BknyKm1EH6D%2BJYnAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF%2FzNh4l902j9EvVU%2FHSt%2BtAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMjgB3HJ5iwC4g9IO6AgEQgDv9YC7VnQpjzj9z9EojMxVWbIRGG0rcw1w4rLbikICsmYIxz56CkLuQkNQeETFC1eHMEcVPK3me8wP9ZwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZwyCrO%2FnTRVesS9GOKne20AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzY7qn%2FlzDIwuC%2FGH8CARCAO66LhDYNcbbBLkTr6XrRjI47t4zfrhYC9J6pNswoG4a7iOi7rGTawU9T%2BkoXZacst2j2xBguymil%2FLjVAgAAAAAMAAAQAAAAAAAAAAAAAAAAAN6vqfIgr40j7%2BOd8rhwvYX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADL3BX1V%2FNXPWZw9kZrRPHbEOhd9LuTxrzULHJhlCZCNA%2FasuETKoNSEJcd4TjQKNslUc9g4h9NY6OH%2BpKFoxnsEkfI%3D&product=jira)** (you need to be a site administrator). Then open **Apps > Meant To Be**.

Judging this? **[JUDGES.md](JUDGES.md)** has a three-minute path and the proof behind every claim.

## It happens on real tickets

We took 36 of the most-voted open requests from Atlassian's own public tracker, 12 each for Jira, Confluence and Jira Service Management. Three AIs that couldn't see each other built every one. **In 15 of the 36, the three builds did different things** in at least one of about five everyday cases. An AI picked those cases, looking for spots where builders might differ.

One of the 15 has 1,013 votes: [hide the "Share with" field](https://jira.atlassian.com/browse/JSDCLOUD-10908). Hal sends a request about his salary. Two of the AIs built it so that only Hal can see it. The third let everyone at his company see it. All three did what the ticket says, and it never mentions this. In the picture, those are the first and the last card. You can play this ticket in the app.

![The same ticket built three ways: only Hal sees his salary question, or his whole company does](docs/real-ticket.png)

## How it works

1. **Press one button.** An AI writes three or four ways the ticket could be built. You press the button once and see what each version does.
2. **Tap the one you meant.** There's no specification to write and no code to read.
3. **Seal one more answer.** You confirm one extra case. AI builders never see it.
4. **Let an AI build it.** Rovo, Claude Code or any other AI gets the ticket with your answers and hands in real code. The app runs that code and checks it against every answer, including the sealed one.
5. **See what every answer missed.** The app then runs the code on up to 1,500 more cases. If it ever does something else than the version you chose, you see the nearest case and tap again. That answer joins the check.
6. **Keep your answers as tests.** Copy them as JavaScript or Python tests for your real code. They come from people, not from the AI that wrote the code.

The same taps keep working afterwards:

- **Changes.** Want 24 hours instead of 48? Only the people whose own answer would change are asked.
- **Contradictions.** A new ticket that goes against an earlier answer is flagged, with who said it and when.
- **Reasons.** Rovo can answer "why isn't this refunded?" with the person, the date and the reason they wrote.

## A real project, built by Claude Code

Somebody asked an open-source library to say "Yesterday" instead of "a day ago". That was in January 2020. The owner called the word ambiguous, and the request is still open.

We put it into Jira. Claude Code read it through the app's Atlassian MCP tools and wrote four versions. We tapped our answers and sealed one more, and Claude Code changed the real library. **Its results matched every answer at the first try, including the sealed one, and all 126 of the library's own tests still pass.** [Everything it wrote, and what this doesn't show](evidence/real-project/README.md).

## Use it from Claude Code, or another AI

The app offers its six actions as Atlassian MCP tools, so an AI outside Jira can use them too. These are the steps we used with Claude Code:

1. **Switch the tools on.** A site administrator opens [admin.atlassian.com](https://admin.atlassian.com), then **Apps > Sites**, your site, **Connected apps**, **Meant To Be**, **Details** and **Tools**, and turns on **Expose tools to MCP-compatible apps**.
2. **Connect.**

   ```bash
   claude mcp add --transport http meant-to-be https://mcp.atlassian.com/forge/47f4286d-6594-4d28-a9fe-5981a9e7e653
   claude mcp login meant-to-be
   ```

   The second line opens Atlassian's sign-in page. Choose the same site there.

3. **Add the skill.** Copy [`skills/meant-to-be`](skills/meant-to-be/SKILL.md) into `.claude/skills/` in your project. It tells the AI when to ask, when to wait for a person and how to hand in its work.
4. **Start a new session** and say: "Build ABC-12 with the meant-to-be skill", with your own ticket's number.

The AI writes the versions and then waits. You tap in Jira. When you say so, it builds, hands in its work and hears whether that is what you meant. It never sees the sealed answer.

## Live in Jira, with Rovo

"Implement AI Tools for Sales Efficiency" is about as vague as a ticket gets. We hadn't prepared anything for this one. Rovo found the moment inside it where builders would differ, scoring a sales lead, and wrote three versions. We tapped one and sealed another answer, and Rovo wrote the code.

On the right, Rovo reports that both answers passed. They did, and so did all five of the tests Rovo wrote for itself. On the left, the app had already found 11 of 30 cases where the code does something else than the version we chose. We cleared the answers and let Rovo build it a second time. Again its own tests passed, and again the app found 11.

![Rovo says both examples passed. Next to it, the app shows a sales lead who gets a different priority than the version we chose](docs/rovo-found.jpg)

## Who it's for

Software teams where one person asks and someone else, more and more often an AI, builds.

## Try it

Open **Apps > Meant To Be** in Jira, press **Load the sample teams** and pick "Let guests cancel a booking". [JUDGES.md](JUDGES.md) walks you through it. In the samples, Claude wrote the code beforehand and the app runs it each time, so they work without Rovo.

For your own ticket, type its number, press **Ask Rovo to write them**, answer, and press **Ask Rovo to build it**.

Without Jira, run `npm ci && npm run try` and open http://localhost:8790. It's the same app with the same samples.

## Does it work?

Claude Sonnet 5.6 wrote real code from the app's own briefs, for 75 meanings of 20 requests. A program counts as right only if it does what was meant in every case the app can try: 12 at the least, 99 in the middle and 1,500 at the most.

| What the AI had to go on | Right |
| --- | --- |
| The request alone | 9 of 75 |
| With the tapped answers | 31 of 75 |
| After the sealed answer caught some and they got a second try | 45 of 75 |
| **After the app asked about the cases it found** | **63 of 75** |

The other 12 are shown as failing, never as done. For those, someone confirms the whole rule in plain words and the builder gets it. Then all 75 are right, which is no surprise, because nothing is left to guess.

- **It would have caught a mistake that really shipped.** Someone asked date-fns, a package with about 128 million downloads a week, to add business days. Nobody said what happens when you start on a Saturday. The published version answered Tuesday for "one business day later", and [had to be corrected](https://github.com/date-fns/date-fns/issues/1584). We gave an AI only the original request. The first case it wrote was a Saturday, one of its versions was the published mistake, and another was the later correction. Of four such mistakes, the app would have shown two and missed two.
- **Passing isn’t enough.** 28 of 75 programs were wrong and had passed every answer, including the sealed one. The app found all 28.
- **An AI’s own tests agree with its mistakes.** The same AI wrote 6 tests for each program. 30 programs were wrong, and **28 of those 30 passed all of their own tests**. The app found all 30.
- **We tried hard to fool it.** 270 programs that only memorize the answers they were shown, and 830 right programs with one small mistake planted in them, such as `<` instead of `<=`. None got past the search, and no right program was ever failed.

`npm run numbers` works all of this out again in a few seconds, without any AI. The programs, briefs and tests are in [`evidence/`](evidence/README.md).

**Limits.** We chose the meanings, not real users. The app compares code with the version you tapped, so it can't help if none of the versions is what you meant and you don't say so. It suits requests that behave differently from case to case, such as rules, limits, refunds and permissions, and it says so when a ticket doesn't. It checks the rule, not a whole finished product.

## How it's built

- **Forge**, with a Custom UI page and a panel in each ticket. Data stays in Forge storage, there are no outside servers, and it's eligible for Runs on Atlassian. It only asks to read Jira tickets and keep its own data.
- **AI code never runs as code.** `src/run.js` reads it into a tree and walks that tree itself, allowing only sums, comparisons and choices. It can't reach Jira, storage, the network or the clock, and it can't run forever. It gave the same results as ordinary JavaScript for all 198 programs in its test.
- **The check and the search are ordinary code** (`src/core.js`), not an AI. Each version is a small table of rules, so the app can play it next to the AI's code, around every limit in both.
- **A Rovo agent** with six actions writes the versions, writes the code, finds unclear tickets and explains past decisions. **Atlassian MCP tools** offer the same actions to other AI builders, such as Claude Code and Cursor.
- **No hidden numbers.** When an AI writes "high engagement" and means 70 or more, the app puts the 70 into the sentence and says the request never gave it, so someone can confirm or change it.
- An agent hears the sealed result once per brief and never hears what the search found, so it can't work out the answer by trying again and again.
- **Two people can answer at the same instant** without overwriting each other. When Jira is too busy to answer, the app waits, tries again and then says so.
- 72 automatic tests, run in a random order with `npm test`. They include 2,000 made-up rules, 5,000 scrambled programs and 3,000 random presses.

## Earlier work

[ClarifyGPT](https://arxiv.org/abs/2310.10996) and [TiCoder](https://arxiv.org/abs/2404.10100) ask programmers about unclear code with tests, and [DeCon](https://arxiv.org/html/2501.02901v1) finds wrong tests that an AI wrote. This app brings the idea to people who don't read code. It adds the sealed answer, the search of the finished code and the team's memory.

## Privacy and licence

The app only reads Jira and keeps its data on your own Atlassian site. [PRIVACY.md](PRIVACY.md) says exactly what it keeps. The code is under the [MIT licence](LICENSE).
