# The tests behind the numbers

There are five, and each one can be run again without an AI:

| Test | Command |
| --- | --- |
| Real tickets | `node dev/real-tickets-score.mjs show` |
| 75 meanings, played through the whole app | `node dev/hunt-test.mjs` |
| The AI's own tests | `node dev/own-tests.mjs evidence/code` |
| Cheats and planted mistakes | `node dev/hard-tests.mjs` |
| Mistakes that really shipped | `cd evidence/packages && npm ci --ignore-scripts && node check.mjs` |

## Real tickets

**Which tickets.** The 12 most-voted open suggestions in each of three public Atlassian projects (JRACLOUD, CONFCLOUD, JSDCLOUD) with a description of 100 to 1,500 characters. We fixed that rule before looking at any of them.

**What happened.** An AI with the same instructions as our Rovo agent wrote 111 versions, about three for each ticket, with about five everyday cases. The app accepted all 36 at the first try. Then three AIs that couldn't see each other, two Claude Sonnet and one Claude Opus, built every ticket from its text alone.

| Result | Count |
| --- | --- |
| Tickets where the three builds did different things in at least one case | 15 of 36 |
| Cases where they did | 32 of 181 |

**Limits.** An AI chose the cases, and it looked for ones where builders might differ. The three builders are from one family of models, so they tend to guess alike. Only titles, votes and links are kept in `real-tickets/tickets.json`; the full texts are on Atlassian's tracker.

JSDCLOUD-10908 is also a sample in the app. Its programs are in `real-sample/` and don't count in the 75 meanings below. In one version, the AI's third program broke an answer it had been shown, and the app caught it.

## Mistakes that really shipped

Four public requests to npm packages, whose published answer had to be corrected in a later version. An AI with the Rovo agent's instructions wrote the versions from the text of the request alone. Then the published packages ran on its cases.

| Request | Published, then corrected | Would the app have shown it? |
| --- | --- | --- |
| [Add business days](https://github.com/date-fns/date-fns/issues/584), date-fns | 2.8.1: one business day after a Saturday is Tuesday. 2.15.0: Monday ([report](https://github.com/date-fns/date-fns/issues/1584)) | **Yes, as the first case.** One version does what was published in 6 of 6 cases, another what was corrected in 6 of 6 |
| [Round down to a quarter of an hour](https://github.com/date-fns/date-fns/issues/3063), date-fns | 3.1.0: 12:14 rounded down is 12:15. 3.2.0: 12:00 ([report](https://github.com/date-fns/date-fns/issues/3129)) | **Yes.** The request gives this example, the AI made it a case, and 3.1.0 fails it. 3.2.0 passes all five |
| [Hide the seconds](https://github.com/sindresorhus/pretty-ms/issues/70), pretty-ms | 9.3.1 shows 45 seconds as "0ms". 10.0.0 shows "45s" | **No.** The versions argue about rounding instead |
| [Keep the zeros](https://github.com/avoidwork/filesize.js/issues/117), filesize | 11.0.20 shows no zeros for 0 bytes. 11.0.21 does | **No.** Nobody thought of an empty file |

**Limits.** We looked for packages whose mistake is known, so this isn't a rate. The AI may have met these packages while it was trained. date-fns has about 128 million downloads a week (npm, December 15 to 21, 2026), but we don't know how many people used these two functions. The filesize mistake had been right in earlier versions.

## The 75 meanings

Claude Sonnet 5.6 wrote small JavaScript programs from this app's own briefs. The app's own check then ran them. Nothing in the programs was edited.

### The first test: the listed cases

Each request comes with 5 or 6 cases. A program is right here if it does what was meant in all of them.

| | |
| --- | --- |
| Requests | 20, all made up except one from Atlassian's public tracker |
| Meanings | 75. Each is one of the ways an AI said the request could be built. We chose them, not real users |
| Programs written with the tapped answers | 75 |

| Result | Count |
| --- | --- |
| Right in every listed case, from the request alone | 6 of 75 |
| Right in every listed case, with the tapped answers | 35 of 75 |
| Right in every listed case, after the caught ones got a second try | 50 of 75 |
| Wrong programs that still passed every answer they could see | 40 of 40 |
| Wrong programs the sealed answer caught | 22 of 40 |
| Right programs the check failed by mistake | 0 of 35 |
| Still wrong and not caught after the second try | 23 of 75 |

Counted case by case, in the 335 cases nobody had tapped: 67% right from the request alone, 80% with the tapped answers. In the 215 of those where the versions differ: 51% and 72%.

### The stricter test: every case the app can try

After a program passes every answer, the app runs it on more cases around the known ones: 10 to 1,450 of them, usually about 90. Here a program is right only if it does what was meant in all of them. Differences that only show up in cases with a zero in them, such as "no refund" for someone who paid nothing, are listed separately and count as right.

| Step | Right | Wrong, but passed every answer |
| --- | --- | --- |
| The request alone | 9 of 75 | not checked |
| First program with the tapped answers | 31 of 75 | |
| After a second try for the ones the sealed answer caught | 45 of 75 | 28 of 75 |
| After the app asked about the cases it found | 63 of 75 | 0 of 75 |
| After someone confirmed the whole rule for the 12 that still failed | 75 of 75 | 0 of 75 |

- The app had something to ask for 28 of the 75 meanings: once for 18, twice for 4 and three times for 6.
- The 12 that were still wrong after two new programs each were shown as failing. Then the person confirms the whole rule in plain words, and the builder gets it. It's no surprise that this works: the rule leaves nothing to guess.
- 9 of the 75 differ only in cases with a zero in them. The app says so.
- Finding these differences is no surprise: the meanings in this test are the versions themselves, so the app compares the code with the right thing. With real people it only works if the version they tapped is what they meant.
- After these programs were written, we shortened the names of some inputs in the found cases. The `.txt` files show what Claude really read.
- We also changed one person's name later. The files here say Raj where the app, the README and the film say Jay. Nothing else about those cases changed.

## The AI's own tests

The same AI got its brief and its own program back and wrote the 6 tests it would ship with it. For the 22 programs built a second time, these are the tests of the second one. A program counts as wrong if it differs from what was meant in any of 3,000 random cases without a zero in them, so this doesn't rely on the app's own search.

| Result | Count |
| --- | --- |
| Wrong programs | 30 of 75 |
| Wrong programs that passed all 6 of their own tests | 28 of 30 |
| Wrong programs with a test that expects the mistake | 22 of 30 |
| Wrong programs the app found | 30 of 30 |

The AI couldn't have known better: the request leaves the answer open. That is why its tests can't find this.

## Cheats and planted mistakes

| Wrong programs | Made | Passed the visible answers | Passed the sealed one too | Passed the search |
| --- | --- | --- | --- | --- |
| Repeat the answers they were shown, and the last one for everything else | 69 | 69 | 36 | 0 |
| Repeat the answers they were shown, and hide another version behind them | 201 | 201 | 78 | 0 |
| Right programs with one small mistake planted in them | 830 | 377 | 291 | 0 |

Programs that turned out to do what was meant, or that only differ in cases with a zero, aren't counted. No AI is involved, so everyone gets the same numbers. The first run let 4 planted mistakes through, all of them about having exactly one day left. The search now always tries a one, and these are the numbers after that.

## Run it again

- `node dev/hunt-test.mjs` plays all 75 meanings through the app and prints the stricter test.

- `node dev/make-code.mjs evidence/code` scores the saved programs and rebuilds `src/samples-code.js`.
- `node --test src/*.test.js` checks the counts through the app itself.
- The briefs are the `.txt` files in `code/`, and the programs are the `.mjs` files with the same names. A plus in a name means it came after a question the app asked. `dev/make-code-briefs.mjs` writes the briefs.

## Limits

- One AI model wrote the versions, the cases and the programs.
- The programs are small functions, not whole products.
- Four of the 40 wrong programs differ only for someone who paid or owed nothing.
