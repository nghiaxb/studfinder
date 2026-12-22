const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const json = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));

test("the Claude Code manifest and the shared one say the same", () => {
  const { $schema, extensions, ...shared } = json("plugin.json");
  assert.deepStrictEqual(shared, json(".claude-plugin/plugin.json"));
});

test("both marketplaces list the plugin by its name, and the logo exists", () => {
  const { name, extensions } = json("plugin.json");
  for (const p of [".claude-plugin/marketplace.json", ".agents/plugins/marketplace.json"]) {
    assert.deepStrictEqual(json(p).plugins.map((x) => x.name), [name], p);
  }
  assert.ok(fs.existsSync(path.join(root, extensions["com.openai"].interface.logo)));
});
