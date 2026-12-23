# Case file format

One Markdown file holds the notes and the cases. `scripts/cases.js` reads it, so keep the `Cases` heading, the numbered case headings, the labels (`Tags:`, `Given:`, `Where:`) and the tag names exactly as below. Everything else is in the user's language.

```markdown
# SHOP-12: gift cards

## Read first
What the feature does in two or three sentences, the words a newcomer needs, the shared accounts and records, and the cases to run first.

## Questions
1. Can a gift card pay for another gift card? The code allows it. No case yet.

## Conflicts
- Expiry (#4): the spec says 12 months, `GiftCard.php:31` uses 365 days. The spec wins; expected to fail in a leap year.

## Before running
- Setup that several cases share, written once: accounts, seeded records, mail access, features not deployed yet, assumptions.

## Coverage
- A card pays all or part of an order → #1, #2
- A card cannot be used after it expires → #4
- Refunds go back to the card → not covered: waiting on question 1

## Cases

### Paying with a card

#### 1. Checkout – pay with a card – balance smaller than the total
Tags: REQ-2; run first: main flow
Given: buyer A is logged in; card G1 holds $30.00; the cart totals $50.00.
1. Open the checkout page.
2. Enter G1 and press "Apply".
- [ ] The amount left to pay is $20.00.
- [ ] G1 shows a balance of $0.00.
Where: https://staging.example.test/checkout

#### 2. Checkout – card code – wrong length
Tags: REQ-2
Given: buyer A is logged in; the cart totals $50.00.
1. Enter one of the codes below and press "Apply".
2. Repeat with the next code.
- [ ] 15 characters: refused.
- [ ] 17 characters: refused.
- [ ] After each try, the total is still $50.00.
> Today's message: "Invalid code"
Where: https://staging.example.test/checkout
```

Leave out a section that would be empty; an update adds `## Changes`.

## Rules

- **Title**: *screen or flow – behavior – condition*. For something with no screen, start with the endpoint or the command.
- **A result** is one `- [ ]` line and one check, so a tester can tick it. A case that tries several values gives each value one line, plus one line for what must hold after every try.
- **Short**: one action per step, one fact per result. A reason, or an instruction several cases repeat, goes once in the notes.
- **For testers**: only what they do and see, named as the screen names it; no endpoints, class names or database columns. A case that needs those is tagged `needs help`.
- **Where**: a URL on the environment the tester opens, plus record IDs or a payload. Never `localhost` or production. Unknown host or ID: a visible `<placeholder>` and a line under *Before running*.
- **Coverage**: one line per acceptance criterion, ending in case numbers, the automated test (`→ covered by test/code.test.js`) or a reason, then the team's written risks left without a case. When the spec has no IDs, number its criteria `AC-1`, `AC-2`.

## Tags

Separate tags with `;`.

| Tag | Use |
| --- | --- |
| `REQ-2`, `AC-1` | The requirement the case checks |
| `run first: <reason>` | Run this when time is short |
| `regression` | Existing behavior the change could break |
| `confirm: <reason>` | The expected result still needs a decision |
| `needs help: <how>` | A tester cannot do it alone: parallel requests, a batch run, a forced failure |

## CSV for a spreadsheet or a test management tool

```
node <skill folder>/scripts/cases.js csv <file.md> > <file.csv>
node <skill folder>/scripts/cases.js csv <file.md> --columns "id=Case ID,title=Summary,given=Precondition,steps,expected=Expected Result" > <file.csv>
```

Columns: `id`, `feature`, `title`, `tags`, `given`, `steps`, `expected`, `note`, `where`. `--columns` picks, orders and renames them. The Markdown file stays the source: edit it and export again.
