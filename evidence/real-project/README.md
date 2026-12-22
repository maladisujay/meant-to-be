# A real project, built by Claude Code

On December 22, 2026 we used the app on a library we didn't write: [javascript-time-ago](https://github.com/catamphetamine/javascript-time-ago) (MIT licence). It turns dates into text such as "2 days ago".

**The request.** [Show "Yesterday" instead of "a day ago"](https://github.com/catamphetamine/javascript-time-ago/issues/33), opened in January 2020 and still open. The library's owner answered that "yesterday" is ambiguous. Nobody ever settled when it should start.

**What happened**

1. We copied the request into a Jira ticket. In our copy, a company's name became "social networks".
2. Claude Code read the ticket through the app's Atlassian MCP tools and wrote four versions ([`versions.json`](versions.json)).
3. We answered in the app. A post from yesterday that is only 20 hours old says "20 hours ago". One that is 40 hours old says "Yesterday". We sealed one more answer.
4. Claude Code read those answers, but not the sealed one, and changed the library ([`change.diff`](change.diff)). It added a new style instead of changing the text on every site that already uses the library.
5. It ran the changed library on every case and handed in the results ([`hand-in.json`](hand-in.json)). **They matched all three answers at the first try, including the sealed one.**

The library had 126 passing tests before. All of them still pass, and there are 8 new ones.

**What this doesn't show**

- For work inside a bigger project, the app compares the results the AI reports. It doesn't run the project, and it doesn't search for more cases as it does with a single function.
- The same Claude Code session wrote the versions, so it had seen the sealed case. It didn't know that this one was sealed. A builder who has never seen the cases is a harder test.
- It is one request. The change isn't part of the library, and we haven't sent it to the owner.

**What it taught us.** In the first try, the app turned down Claude Code's versions seven times, because only our Rovo agent knew the exact format. Now the app tells every AI the format, and a new session got it right at the first try.
