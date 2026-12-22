# Working on the Studfinder repo

This repo ships one skill, `skills/test-cases/SKILL.md`. This file is for changing the repo itself.

- Every rule lives in one place: how to think in `SKILL.md`, how the file looks in `references/format.md`. `scripts/cases.js` enforces the format, so change the three together. A test checks the example in `format.md`.
- Add a rule only for a failure you have seen in a run, and first try rewording or replacing the line that should have prevented it. The skill gets worse as it grows.
- Keep it free of one team's habits (column names, languages, tools). Those belong in `--columns` or the user's request.
- Before committing: `node --test test/*.test.js` and `claude plugin validate .`. When you change a rule, run the evals before and after.
- Two manifests carry the same name, version and description: `.claude-plugin/plugin.json` for Claude Code, and `plugin.json` at the root (the Agent Plugins format) for Codex, Copilot CLI and Antigravity. Codex finds the plugin through `.agents/plugins/marketplace.json`, the others through `.claude-plugin/marketplace.json` or the repo URL. Change both manifests together; a test compares them.
- Bump `version` when users would notice the change, then publish a release for it: `gh release create v<version> --generate-notes`.
- Keep `SKILL.md` free of any one agent's commands and tool names.
- Commit message: one line, Conventional Commits, plus the trailer `Co-Authored-By: Claude <noreply@anthropic.com>` when Claude worked on it.
