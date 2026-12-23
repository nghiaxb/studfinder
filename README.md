<p align="center">
  <img src="assets/icon.svg" width="200" alt="Studfinder: a stud finder on a wall, with an X marking the stud behind it">
</p>

<h1 align="center">Studfinder</h1>

<p align="center">
  <em>Finds where it could break. Lets the spec decide what's right.</em>
</p>

A stud finder reads what is behind the wall and marks the spot on the outside.
This plugin does that for manual testing: your coding agent reads the spec and
the code, then writes test cases a person can run on the screen.

A good agent already writes a decent list when you ask for test cases. In our
trial on a small app, it caught every planted bug without the plugin. What its
list lacked was the rest of real use: the button pressed twice, two requests at
the same moment, a save that fails halfway. It marked 15 of 18 cases high
priority, so there was no clear place to start, and it did not show which
requirement each case covers.

Studfinder works from two sources and keeps them apart:

- **The code shows where to test**: limits, states, permissions, side effects,
  what else the change touches.
- **The spec decides what is right.** Where they differ, the case follows the
  spec and says it is expected to fail.
- **Nobody decided?** It becomes a question for you, not an invented result.
- **Every case must be able to fail.** A case that no plausible bug would trip
  is dropped, and two that catch the same bug are merged.
- **A person has to run it.** Exact values, its own records, one action per
  step, results you can see and tick.

## Use it

```
/studfinder:test-cases docs/spec.md, code in src/orders, testers use https://staging.example.test
```

That is the Claude Code command. In any agent you can just ask: "write test
cases for ticket SHOP-12", "update the cases after this spec change", "review
these cases for gaps".

It works best when you name the spec, the code or the diff, the environment
testers open, and anything decided since the spec was written. For several
features it does the riskiest one first and asks what to change before it goes
on; say "finish in one go" to skip that.

## What you get

One Markdown file, `docs/test-cases/<ticket>.md`:

```markdown
#### 6. Edit product – SKU length – 2 and 13 characters
Tags: AC-2
Given: admin X is logged in; product P6 has SKU "BASE06"; a SKU has 3 to 12 characters.
1. Open the edit page of P6.
2. Enter one of the values below and press "Save".
3. Open the page again and read the SKU.
4. Repeat with the other value.
- [ ] "Z6" (2 characters): an error is shown.
- [ ] "Z6BCDEFGHJ123" (13 characters): an error is shown.
- [ ] After each try, the saved SKU is still "BASE06".
Where: https://staging.example.test/products/P6/edit
```

Above the cases: what a newcomer needs to know, open questions, where the spec
and the code disagree, what to set up first, and which cases cover each
criterion.

Need a spreadsheet or a test management tool? Ask for a CSV and name the columns
you want. From a clone of this repo you can also run it yourself:

```
node skills/test-cases/scripts/cases.js csv docs/test-cases/SHOP-12.md --columns "id=Case ID,title,given=Precondition,steps,expected" > cases.csv
```

The [format](skills/test-cases/references/format.md) is plain Markdown, so you can
edit cases by hand. `cases.js check <file>` finds broken numbering, cases with
no result, and coverage that points at nothing.

## Techniques it uses

The approach is gray-box: white-box to find what to test, black-box to write it.
The agent reads the code for limits, states and side effects; the tester only
needs the screen or the API.

| Technique | How it is applied |
|---|---|
| Boundary value analysis | Just outside, on and just inside each limit: 3 to 12 gives 2, 3, 4, 11, 12, 13 |
| Equivalence partitioning | One value from each kind of invalid input |
| Decision table | Conditions that decide a result together; combinations merge only when the outcome and the risk are the same |
| State transition | The states and transitions found in the spec and the code |
| Error guessing | Pressed twice, Back and reload, a slow network, two tabs, very long text or HTML, only where the feature has that trait |
| Regression | Features that share what the change touched, and data that existed before it |
| Risk-based | `run first` goes to the main flows and at most one case per kind of risk: money, data, permission |

## Install

The checker and the CSV export need `node` on `PATH`.

### Claude Code

```
/plugin marketplace add nghiaxb/studfinder
/plugin install studfinder@studfinder
```

From a local folder, give its path instead of `nghiaxb/studfinder`.

### Other agents

| Agent | Install |
|---|---|
| Codex | `codex plugin marketplace add nghiaxb/studfinder`, then `codex plugin add studfinder@studfinder` |
| Copilot CLI | `copilot plugin marketplace add nghiaxb/studfinder`, then `copilot plugin install studfinder@studfinder` |
| Antigravity CLI | `agy plugin install https://github.com/nghiaxb/studfinder` |
| Cursor, Gemini CLI, OpenCode, Windsurf, Cline and others | `npx skills add nghiaxb/studfinder`, then pick your agent ([skills CLI](https://github.com/vercel-labs/skills)) |

Or copy the folder `skills/test-cases` into the place your agent reads skills
from; many read `.agents/skills/` in a project. The skill is called `test-cases`
everywhere, so if your agent does not pick it up on its own, ask for it by name.

The trial above ran in Claude Code. In the other agents, installing has been
checked but the quality of the cases has not; reports are welcome.

## What it does not do

It does not run the app, and it does not write automated tests. The cases are a
design: read the questions and the conflicts before you hand them to a tester.

## Goes well with

[Crowbar](https://github.com/nghiaxb/crowbar). Studfinder marks the spot;
Crowbar pries the rotten board out.

## Evals

`evals/` holds cases for `claude plugin eval`: small projects with bugs planted
in the code. Each run spends API credit.

```
claude plugin eval . --scaffold --allow-tools Write Edit Bash
```

## License

MIT
