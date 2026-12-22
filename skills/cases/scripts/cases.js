#!/usr/bin/env node
// Checks a Studfinder case file, or exports it as CSV. The format is in ../references/format.md.
// Usage: node cases.js check <file.md>
//        node cases.js csv <file.md> [--columns "id=Case ID,title,steps"] > cases.csv
const fs = require("fs");

const COLUMNS = {
  id: "ID", feature: "Feature", title: "Title", tags: "Tags", given: "Precondition",
  steps: "Steps", expected: "Expected result", note: "Note", where: "Where",
};
const MAX_RESULTS = 6;

function parse(text) {
  const cases = [];
  const stray = [];
  let section = "", feature = "", current = null, field = null, fenced = false;
  text.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const heading = !fenced && line.match(/^(#{1,4})\s+(.*?)\s*$/);
    if (heading) {
      current = field = null;
      const [, marks, name] = heading;
      if (marks.length <= 2) { section = name; feature = ""; }
      else if (section === "Cases" && marks.length === 3) feature = name;
      else if (section === "Cases") {
        const m = name.match(/^(\d+)\.\s+(.+)$/);
        if (!m) { stray.push({ line: i + 1, name }); return; }
        current = { line: i + 1, id: Number(m[1]), feature, title: m[2], tags: "", given: "", where: "", steps: [], expected: [], note: [] };
        cases.push(current);
      }
      return;
    }
    if (!current || !line.trim()) return;
    let m;
    if ((m = line.match(/^(Tags|Given|Where):\s*(.*)$/))) { field = m[1].toLowerCase(); current[field] = m[2].trim(); }
    else if ((m = line.match(/^- \[[ xX]\]\s+(.+)$/))) { field = "expected"; current.expected.push(m[1].trim()); }
    else if ((m = line.match(/^\d+\.\s+(.+)$/))) { field = "steps"; current.steps.push(m[1].trim()); }
    else if ((m = line.match(/^>\s?(.*)$/))) { field = "note"; current.note.push(m[1].trim()); }
    else if (field) { // a wrapped line, or a code block under a step
      if (Array.isArray(current[field])) current[field][current[field].length - 1] += "\n" + line.trim();
      else current[field] += "\n" + line.trim();
    }
  });
  return { cases, stray };
}

function coverageRefs(text) {
  const body = text.split(/^## Coverage\s*$/m)[1];
  if (body === undefined) return null;
  return [...body.split(/^## /m)[0].matchAll(/#(\d+)/g)].map((m) => Number(m[1]));
}

function check(text) {
  const { cases, stray } = parse(text);
  const errors = stray.map((s) => `line ${s.line}: "${s.name}" is not "#### <number>. <title>"`);
  const warnings = [];
  if (!cases.length) errors.push('no cases found under a "## Cases" heading');
  const ids = new Set();
  for (const c of cases) {
    const at = `#${c.id} (line ${c.line})`;
    if (ids.has(c.id)) errors.push(`${at}: the number is used twice`);
    ids.add(c.id);
    if (!c.steps.length) errors.push(`${at}: no numbered steps`);
    if (!c.expected.length) errors.push(`${at}: no "- [ ]" result`);
    if (!c.given) warnings.push(`${at}: no "Given:" line`);
    if (c.expected.length > MAX_RESULTS) warnings.push(`${at}: ${c.expected.length} results; consider splitting the case`);
    if (/\/\/(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(c.where)) errors.push(`${at}: "Where" is a host no tester can open`);
  }
  const refs = coverageRefs(text);
  if (!refs) warnings.push('no "## Coverage" section');
  else {
    for (const id of new Set(refs)) if (!ids.has(id)) errors.push(`Coverage names #${id}, which does not exist`);
    for (const id of ids) if (!refs.includes(id)) warnings.push(`#${id} is not named in Coverage`);
  }
  return { count: cases.length, errors, warnings };
}

function parseColumns(spec) {
  if (!spec) return Object.entries(COLUMNS);
  return spec.split(",").map((part) => {
    const [key, ...name] = part.split("=");
    const k = key.trim();
    if (!Object.hasOwn(COLUMNS, k)) throw new Error(`unknown column "${k}"; use ${Object.keys(COLUMNS).join(", ")}`);
    return [k, name.join("=").trim() || COLUMNS[k]];
  });
}

function toCsv(text, columnSpec) {
  const columns = parseColumns(columnSpec);
  const value = (c, key) => {
    if (key === "steps") return c.steps.map((s, i) => `${i + 1}. ${s}`).join("\n");
    return Array.isArray(c[key]) ? c[key].join("\n") : String(c[key]);
  };
  const cell = (v) => {
    const safe = /^[=+\-@\t\r]/.test(v) ? "'" + v : v; // a spreadsheet would run it as a formula
    return /[",\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
  };
  const rows = [columns.map(([, name]) => name), ...parse(text).cases.map((c) => columns.map(([key]) => value(c, key)))];
  return "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n"; // BOM: Excel reads UTF-8
}

function main(argv) {
  const [command, file, flag, spec] = argv;
  if (!["check", "csv"].includes(command) || !file || (flag && (command !== "csv" || flag !== "--columns" || !spec))) {
    console.error('usage: cases.js check <file.md> | csv <file.md> [--columns "id=Case ID,title,steps"]');
    return 2;
  }
  const text = fs.readFileSync(file, "utf8");
  const { count, errors, warnings } = check(text);
  if (command === "check") {
    warnings.forEach((w) => console.log("WARN  " + w));
    errors.forEach((e) => console.log("ERROR " + e));
    console.log(`${count} case(s), ${errors.length} error(s), ${warnings.length} warning(s)`);
    return errors.length ? 1 : 0;
  }
  if (errors.length) { // exporting a broken file would drop cases without a word
    errors.forEach((e) => console.error("ERROR " + e));
    return 1;
  }
  process.stdout.write(toCsv(text, spec));
  return 0;
}

if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
module.exports = { parse, check, toCsv };
