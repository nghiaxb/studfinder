const test = require("node:test");
const assert = require("node:assert");
const { titleError } = require("../src/title");
const { create } = require("../src/bookings");

for (const [n, ok] of [[0, false], [2, false], [3, true], [4, true], [59, true], [60, true], [61, false]]) {
  test(`a title of ${n} characters is ${ok ? "accepted" : "refused"}`, () => {
    assert.strictEqual(titleError("a".repeat(n)) === null, ok);
  });
}

test("the request itself is refused, and nothing is saved", async () => {
  const saved = [];
  const res = { status(c) { this.code = c; return this; }, json() {} };
  await create({ user: { id: 1 }, body: { title: "ab" } }, res, { bookings: { insert: (b) => saved.push(b) } });
  assert.deepStrictEqual([res.code, saved], [422, []]);
});
