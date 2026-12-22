<h1 align="center">Studfinder</h1>

<p align="center">
  <em>Finds where it could break. Lets the spec decide what's right.</em>
</p>

A stud finder reads what is behind the wall and marks the spot on the outside.
This plugin does that for manual testing: your coding agent reads the spec and
the code, then writes test cases a person can run on the screen.

A good agent already writes a decent list when you ask for test cases. What the
list tends to miss is what only happens when real people use the app: the button
pressed twice, two people on the same record, a save that fails halfway. It
marks most cases "high priority", so nobody knows where to start, and it does
not show which requirement has no case.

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
/studfinder:cases docs/spec.md, code in src/orders, testers use https://staging.example.test
```

Or just ask: "write test cases for ticket SHOP-12", "update the cases after this
spec change", "review these cases for gaps".

It works best when you name the spec, the code or the diff, the environment
testers open, and anything decided since the spec was written. For several
features it does the riskiest one first and asks what to change before it goes
on; say "finish in one go" to skip that.

## What you get

One Markdown file, `docs/test-cases/<ticket>.md`:

```markdown
#### 6. Edit product – SKU length – 2 and 13 characters
Tags: AC-2
Given: admin X is logged in; product P6 has SKU "BASE06".
1. Open the edit page of P6.
2. Enter one of the values below and press "Save".
3. Open the page again and read the SKU.
4. Repeat with the other value.
- [ ] "Z6" (2 characters): an error is shown.
- [ ] "Z6BCDEFGHJ123" (13 characters): an error is shown.
- [ ] After each try, the saved SKU is still "BASE06".
```

Above the cases: what a newcomer needs to know, open questions, where the spec
and the code disagree, what to set up first, and which cases cover each
criterion.

Need a spreadsheet or a test management tool? Ask for a CSV, or run:

```
node skills/cases/scripts/cases.js csv docs/test-cases/SHOP-12.md --columns "id=Case ID,title,given=Precondition,steps,expected" > cases.csv
```

The [format](skills/cases/references/format.md) is plain Markdown, so you can
edit cases by hand. `cases.js check <file>` finds broken numbering, cases with
no result, and coverage that points at nothing.

## Install

```
/plugin marketplace add nghiaxb/studfinder
/plugin install studfinder@studfinder
```

From a local folder, give its path instead of `nghiaxb/studfinder`. The checker
and the CSV export need `node` on `PATH`.

## What it does not do

It does not run the app, and it does not write automated tests. The cases are a
design: read the questions and the conflicts before you hand them to a tester.

## Goes well with

[Crowbar](https://github.com/nghiaxb/crowbar). Studfinder marks the spot;
Crowbar pries the rotten board out.

## Evals

`evals/` holds cases for `claude plugin eval`: small projects with bugs planted
in the code. Run `claude plugin eval . --scaffold`. Each run spends API credit.

## License

MIT
