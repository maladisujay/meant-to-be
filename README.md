# To the Letter

**An AI can follow your request word for word and still build the wrong thing. This Jira app lets you tap the version you meant, runs the code the AI wrote, and finds the cases where it does something else.**

A ticket says "Managers should approve expenses over £500." Raj claims a £750 flight while his manager is on holiday. Does it wait, or go to another manager? The ticket never said, so an AI simply picks one, and nobody finds out until Raj does.

In [Atlassian's 2026 developer survey](https://www.atlassian.com/teams/software-development/state-of-developer-experience-2026), 49% of developers spend four or more hours a week reviewing AI output and correcting prompts. 65% say they spend time on [AI work that missed the original intent](https://infoq.com/news/2026/10/atlassian-devex-2026).

## It happens on real tickets

We took 36 of the most-voted open requests from Atlassian's own public tracker, 12 each for Jira, Confluence and Jira Service Management. Three AIs that couldn't see each other built every one. **In 15 of the 36, the three builds did different things.**

One of them has 1,013 votes: [hide the "Share with" field](https://jira.atlassian.com/browse/JSDCLOUD-10908). Hal sends a request about his salary. In two builds, only Hal can see it. In the third, so can everyone at his company. All three did what the ticket says, and it never mentions this. This ticket is one of the samples in the app, so you can play it yourself.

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

## Who it's for

Software teams where one person asks and someone else, more and more often an AI, builds.

## Try it in three minutes

The sample teams work without Rovo.

1. Open **Apps > To the Letter** in Jira, press **Load the sample teams** and pick "Let guests cancel a booking".
2. Press **Cancel booking**, tap "Your £80 is not refunded", then **Yes, seal it**.
3. Press **Let Claude build it**. The code gets the visible answer right and the sealed one wrong, because it had to guess that "late" means 24 hours.
4. Press **48 is right. Tell the builder**, then build again.
5. Open "Managers should approve expenses over £500". Tap "Accepted. No approval needed." twice, seal the next one and build. Claude's code passes every answer, and then the app finds Raj.

For your own ticket, type its number, press **Ask Rovo to write them**, answer, and press **Ask Rovo to build it**.

## Does it work?

Claude Sonnet 5.6 wrote real code from the app's own briefs, for 75 meanings of 20 requests. A program counts as right only if it does what was meant in every case the app can try, usually about 90.

| What the AI had to go on | Right |
| --- | --- |
| The request alone | 9 of 75 |
| With the tapped answers | 31 of 75 |
| After the sealed answer caught some and they got a second try | 45 of 75 |
| After the app asked about the cases it found | 63 of 75 |
| **After someone confirmed the whole rule for the 12 that still failed** | **75 of 75** |

- **Passing isn’t enough.** Before the app looked at more cases, 28 of 75 programs were wrong and had passed every answer, including the sealed one. After it, none were.
- **An AI’s own tests agree with its mistakes.** The same AI wrote 6 tests for each program. Of the 30 programs that were wrong after the second try, **28 passed all of their own tests**, and 22 had a test that expected the mistake. The app found all 30.
- **Cheating doesn’t work.** We made 270 wrong programs that memorize the answers they were shown and hide something else behind them. All 270 pass the visible answers, 114 pass the sealed one too, and none gets past the search.
- **Small mistakes don’t slip through.** We planted 830 mistakes in right programs, such as `<` instead of `<=`. The answers alone missed 291 of them, and the search found every one.
- **No false alarms.** No right program was failed by mistake.

For the AI’s own tests, the cheats and the planted mistakes, whether a program is really wrong was decided without the app, in 3,000 random cases each. You can run all of this again from `evidence/`.

**Limits.** We chose the meanings, not real users. The app compares code with the version you tapped, so it can't help if none of the versions is what you meant and you don't say so. The last step hands the builder the rule itself, so getting it right there is expected. It suits requests that behave differently from case to case, such as rules, limits, refunds and permissions, and it says so when a ticket doesn't. It checks the rule, not a whole finished product.

## How it's built

- **Forge**, with a Custom UI page and a panel in each ticket. Data stays in Forge storage, there are no outside servers, and it's eligible for Runs on Atlassian. It only asks to read Jira tickets and keep its own data.
- **AI code never runs as code.** `src/run.js` reads it into a tree and walks that tree itself, allowing only sums, comparisons and choices. It can't reach Jira, storage, the network or the clock, and it can't run forever. It gave the same results as ordinary JavaScript for all 198 programs in its test.
- **The check and the search are ordinary code** (`src/core.js`), not an AI. Each version is a small table of rules, so the app can play it next to the AI's code, around every limit in both.
- **A Rovo agent** with six actions writes the versions, writes the code, finds unclear tickets and explains past decisions. **Atlassian MCP tools** offer the same actions to Claude Code and Cursor.
- An agent hears the sealed result once per brief and never hears what the search found, so it can't work out the answer by trying again and again.
- **Two people can answer at the same instant** without overwriting each other. When Jira is too busy to answer, the app waits, tries again and then says so.
- 67 automatic tests, run in a random order with `npm test`. They include 2,000 made-up rules, 5,000 scrambled programs and 3,000 random presses.

## Earlier work

[ClarifyGPT](https://arxiv.org/abs/2310.10996) and [TiCoder](https://arxiv.org/abs/2404.10100) ask programmers about unclear code with tests. This brings the idea to people who don't read code, and adds the sealed answer, the search for missed cases and the team's memory.
