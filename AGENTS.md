# Working on the Studfinder repo

This repo ships one skill, `skills/cases/SKILL.md`. This file is for changing the repo itself.

- Every rule lives in one place: how to think in `SKILL.md`, how the file looks in `references/format.md`. `scripts/cases.js` enforces the format, so change the three together. A test checks the example in `format.md`.
- Add a rule only for a failure you have seen in a run, and first try rewording or replacing the line that should have prevented it. The skill gets worse as it grows.
- Keep it free of one team's habits (column names, languages, tools). Those belong in `--columns` or the user's request.
- Before committing: `node --test test/cases.test.js` and `claude plugin validate .`. When you change a rule, run the evals before and after.
- Bump `version` in `.claude-plugin/plugin.json` when users would notice the change.
- Commit message: one line, Conventional Commits.
