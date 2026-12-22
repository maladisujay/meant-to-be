# Privacy

Meant To Be is a Jira app. It runs only on Atlassian's servers (Forge). It has no servers of its own, and it doesn't send your data to the people who made it or to anyone else.

## What it reads

The text of the Jira tickets you open in it, and the names and account IDs of the people it shows. It uses your own Jira permissions, so it can't show you a ticket you couldn't open yourself. It never changes a ticket.

## What it keeps

In Forge storage on your own Atlassian site:

- the ticket's key and text, and the different ways it could be built
- what people answered, with their name, their Jira account ID, the time, and the reason if they wrote one
- the code or results an AI handed in, and what happened when the app ran it

Only people who can open a ticket in Jira can see what is kept about it.

## AI

- When you ask Rovo to do something, Rovo reads the ticket and your answers. Atlassian runs Rovo, under its own terms. It never gets the sealed answer.
- If an administrator turns on access for other AI apps and you sign in with one, that app can read the same things as Rovo. What it does with them is up to its maker.
- The code an AI hands in runs inside the app, in a small engine that can't reach Jira, storage or the network.

## Deleting it

**Clear the answers and start again** removes the answers on a ticket. When the app is uninstalled, Atlassian removes everything it kept, under Atlassian's own rules for Forge apps.

## Logs

If something goes wrong, the app writes the error to its Forge log. An administrator can switch off log sharing in Atlassian Administration.

## Questions

Write to the maker through [Devpost](https://devpost.com/maladisujay). Last changed on December 22, 2026.
