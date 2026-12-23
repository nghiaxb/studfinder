---
name: test-cases
description: Use when the user wants manual test cases, a QA checklist or a regression set for a feature, ticket, spec, mock or pull request, or wants an existing set of cases updated or reviewed for gaps. Not for automated unit, integration or end-to-end test code.
---

# Studfinder: manual test cases

A stud finder reads what is behind the wall and marks the spot on the outside. Derive white-box: read the code to find limits, states, permissions and side effects. Write black-box: a person runs each case on the screen or through the API and judges it by what they can see.

**The code shows where to test. The spec decides what is right.**

| Request | Do |
| --- | --- |
| New cases for one feature | Steps 1 to 5 |
| New cases for several features, unless asked to finish in one go | Steps 1 and 2 for all. Steps 3 and 4 for the riskiest feature only, then end the turn: show its cases and ask what to change. Carry the answer into the rest |
| Update existing cases | Steps 1 to 5, with *Updating* |
| Review existing cases | *Reviewing* |

Write in the language of the request. Write for a **tester** who is new to the feature unless the request asks for developer cases. Ask only for what is missing and would change the cases, in one message; everything else becomes an assumption or a question in the file.

## 1. Settle what decides right and wrong

The **oracle**, what decides an expected result, is the approved requirement and the decisions made on it. A result copied from the code passes even when the code is wrong.

- **Sources disagree**: approved beats proposed, the latest decision beats the document it replaced. Record which one won.
- **Code differs from the oracle**: the case follows the oracle and is expected to fail there. Record the difference. It has not failed until someone runs it.
- **Not built yet**: write the cases from the oracle and say they cannot run until it ships. That is not a defect.
- **Oracle silent**: where the code handles the edge on purpose (a limit, a default), write the case on today's behavior and tag it `confirm`; a pass then means "unchanged", not "right". Otherwise write no case. When the answer would change a result or what gets tested, it is a question.

A product rule that holds everywhere also counts as an oracle: a unique key, a count that matches the rows it labels.

**Done:** every acceptance criterion is listed, and every disagreement has a winner or a question.

## 2. Map the risks

Keep a working list; each line ends in case numbers, the automated test that already checks it, *out of scope* or *not a risk here*, with the reason. An automated test replaces the case only if it runs in the project's suite; each permission, money or data risk keeps one manual case. Feed it from:

- the criteria from step 1;
- risks the team already wrote down: a plan, known issues, past bugs;
- what the code reaches from its entry points: validation and limits, states and transitions, permissions and ownership, jobs, mail and notifications, other systems, derived numbers, **data that existed before the change**, empty and error states;
- for a change, the features that share what it touched: one `regression` case per shared point whose break would matter;
- the table below, for the traits this feature has.

| The feature has | Probe |
| --- | --- |
| A form or button that writes data | Press twice, Enter then click, submit on a slow network: one record, one effect. One case per write that moves money or stock; other forms share one |
| Async loading | Change quickly so an old response arrives last; slow or failed request |
| State in the URL, or several steps | Reload, Back, new tab, a link into a later step, an earlier choice changed midway |
| Unsaved input | Leave midway; the session ends, then submit |
| Records several people or jobs change | The same record in two tabs; act on one whose state just changed |
| A write across tables or services | It fails midway: nothing is left half-written |
| User text shown back | Very long, emoji, HTML: the layout holds and nothing executes |
| A deadline, daily total or scheduled job | Just before and after midnight and month end; which time zone sets the date |
| Records owned by a user, team or tenant | Send the request directly, or swap the ID for someone else's: refused, nothing changes. Lists, search, counts and exports show only the caller's own. A hidden button is not a guard |

A risk that is hard to trigger by hand still gets a case, tagged `needs help`.

## 3. Write the cases

Follow [references/format.md](references/format.md) and write one file, `docs/test-cases/<ticket-or-feature>.md`, in the repo that holds the spec, or where the user asks.

- **One case, one objective**: the same starting state and account, run in one sitting, up to about six results. Order by flow, then normal, boundary, error.
- **Boundaries**: at each limit, the value just outside, the limit and the value just inside (3 to 12 gives 2, 3, 4, 11, 12, 13), plus one value from each kind of invalid input. Values of one field may share a case, each tried alone, never two invalid values at once.
- **Combined conditions**: work through a decision table; merge only combinations with the same outcome and the same risk.
- **Refused actions**: check that every effect the action would have had (state, stock, mail, a new record) did not happen.
- **Bug fix**: a case that follows the reported steps and expects the corrected result, plus its neighbors. Missing steps to reproduce are a question, not a guess.
- **Concrete data**: "51 characters (limit 50)", not "too long". Pick values that make a wrong build visible.
- **Independent**: cases run in any order, so each names its own records and how they got there. Compare a number other cases also change with the value noted before acting.
- **On-screen text** is quoted exactly, in the language on the screen. A message is a result only when the oracle approves its wording; otherwise expect the outcome and add the code's message as a `>` note.

## 4. Check your own work

Run `node <this skill's folder>/scripts/cases.js check <file>` and fix every error. A clean run proves the format, not the content. Then reread every case:

- **It can fail.** Name the plausible wrong build this case would catch. Drop a case with none, security cases excepted; merge cases that catch the same one.
- **It traces.** Every result comes from the oracle or is tagged `confirm`, and no case asserts what the file lists as a question.
- **It adds up.** Recompute every number by the oracle's rule, not the code's formula.
- **It runs.** The data can be set up, the steps open every screen a result names and note every "before" value, and a case that spoils data says how to reset it.
- **`run first` is rare.** In each feature, only the main flows plus at most one case per kind of risk: money, data, permission.

## 5. Hand over

Give the file, the number of cases, the results expected to fail and why, the questions, and what has to be ready before anyone can start. Say that the cases come from the spec and the code and that nobody has run them. When the user wants a spreadsheet, run `cases.js csv` as format.md describes.

## Updating

Keep what is still right, revise what changed, retire what left the scope, add what is missing. A case keeps its number only while it tests the same scenario. A retired number is never reused, and new content takes the next free one. List the kept, revised, retired and added numbers with the reasons.

## Reviewing

Do steps 1 and 2, then hold every case against step 4. Report, changing no file until asked:

- **Findings**: case number, what is wrong, the evidence (source and line), the fix.
- **Gaps**: criteria and risks with no case, each with a suggested one.
- Questions, and what the review could not check.
