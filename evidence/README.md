# The test behind the numbers

Claude Sonnet 5.6 wrote small JavaScript programs from this app's own briefs. The app's own check then ran them. Nothing in the programs was edited.

## The first test: the listed cases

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

## The stricter test: every case the app can try

After a program passes every answer, the app runs it on more cases around the known ones: 10 to 1,450 of them, usually about 90. Here a program is right only if it does what was meant in all of them. Differences that only show up in cases with a zero in them, such as "no refund" for someone who paid nothing, are listed separately and count as right.

| Step | Right | Wrong, but passed every answer |
| --- | --- | --- |
| The request alone | 9 of 75 | not checked |
| First program with the tapped answers | 31 of 75 | |
| After a second try for the ones the sealed answer caught | 45 of 75 | 28 of 75 |
| After the app asked about the cases it found | 63 of 75 | 0 of 75 |

- The app had something to ask for 28 of the 75 meanings: once for 18, twice for 4 and three times for 6.
- The 12 that are still wrong are shown as failing. We stopped after two new programs for each.
- 9 of the 63 differ only in cases with a zero in them. The app says so.
- Finding these differences is no surprise: the meanings in this test are the versions themselves, so the app compares the code with the right thing. With real people it only works if the version they tapped is what they meant.
- After these programs were written, we shortened the names of some inputs in the found cases. The `.txt` files show what Claude really read.

## Run it again

- `node dev/hunt-test.mjs` plays all 75 meanings through the app and prints the stricter test.

- `node dev/make-code.mjs evidence/code` scores the saved programs and rebuilds `src/samples-code.js`.
- `node --test src/*.test.js` checks the counts through the app itself.
- The briefs are the `.txt` files in `code/`, and the programs are the `.mjs` files with the same names. A plus in a name means it came after a question the app asked. `dev/make-code-briefs.mjs` writes the briefs.

## Limits

- One AI model wrote the versions, the cases and the programs.
- The programs are small functions, not whole products.
- Four of the 40 wrong programs differ only for someone who paid or owed nothing.
