const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { parse, check, toCsv } = require("../skills/test-cases/scripts/cases.js");

const file = (cases, coverage = "- all → #1") => `# T\n\n## Coverage\n${coverage}\n\n## Cases\n\n### Cart\n\n${cases}\n`;
const ONE = "#### 1. Cart – add\nTags: REQ-1\nGiven: an empty cart.\n1. Press \"Add\".\n- [ ] The cart shows 1 item.\nWhere: https://staging.example.test/cart";

test("the example in format.md passes the checker", () => {
  const doc = fs.readFileSync(path.join(__dirname, "../skills/test-cases/references/format.md"), "utf8");
  const example = doc.match(/```markdown\r?\n([\s\S]*?)```/)[1].replace("→ #4", "→ #2");
  const r = check(example);
  assert.deepStrictEqual([r.count, r.errors, r.warnings], [2, [], []]);
});

test("reads every part of a case, wrapped lines included", () => {
  const [c] = parse(file(ONE.replace("1 item.", "1 item\n  and a total.") + "\n> Today: \"Added\"")).cases;
  assert.strictEqual(c.feature, "Cart");
  assert.deepStrictEqual(c.steps, ['Press "Add".']);
  assert.deepStrictEqual(c.expected, ["The cart shows 1 item\nand a total."]);
  assert.deepStrictEqual(c.note, ['Today: "Added"']);
});

test("ticked results still count, and headings inside a code block are not cases", () => {
  const r = parse(file(ONE.replace("- [ ]", "- [x]").replace('1. Press "Add".', '1. Send:\n```\n#### 9. not a case\n```')));
  assert.strictEqual(r.cases.length, 1);
  assert.strictEqual(r.cases[0].expected.length, 1);
});

for (const [name, text, error] of [
  ["a repeated number", file(ONE + "\n\n" + ONE), /used twice/],
  ["a case with no result", file(ONE.replace("- [ ] ", "")), /no "- \[ \]" result/],
  ["a case with no steps", file(ONE.replace("1. Press", "Press")), /no numbered steps/],
  ["a heading without a number", file("#### Cart – add"), /is not "####/],
  ["coverage of a missing case", file(ONE, "- all → #1, #7"), /names #7/],
  ["a localhost address", file(ONE.replace("staging.example.test", "localhost:3000")), /no tester can open/],
  ["an empty file", "", /no cases found/],
]) {
  test("reports " + name, () => assert.match(check(text).errors.join("\n"), error));
}

test("a case missing from coverage is a warning", () => {
  assert.match(check(file(ONE, "- nothing yet")).warnings.join("\n"), /#1 is not named/);
});

test("CSV quotes text, picks and renames columns", () => {
  const csv = toCsv(file(ONE), "id=Case ID,steps,expected=Result");
  assert.strictEqual(csv, '\uFEFFCase ID,Steps,Result\r\n1,"1. Press ""Add"".",The cart shows 1 item.\r\n');
});

test("CSV never starts a cell with a formula", () => {
  assert.match(toCsv(file(ONE.replace("The cart shows 1 item.", "=1+1")), "expected"), /\r\n'=1\+1\r\n/);
});

test("CSV rejects an unknown column", () => {
  assert.throws(() => toCsv(file(ONE), "priority"), /unknown column "priority"/);
});
