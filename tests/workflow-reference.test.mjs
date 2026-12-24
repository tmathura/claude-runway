import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = path.join(ROOT, ".claude", "skills");
const COMMON = path.join(SKILLS, "workflow-common");
const read = (file) => fs.readFileSync(file, "utf8");
const flat = (text) => text.replace(/^\/\/ ?/gm, "").replace(/\s+/g, " ");

const shared = fs.readdirSync(COMMON).filter((name) => name.endsWith(".md"));
const section = read(path.join(COMMON, "REFERENCE.md")).split("\n## Reading these files\n")[1].split("\n## ")[0];
const rows = section.split("\n").filter((line) => line.startsWith("| `")).map((line) => line.split("|").map((cell) => cell.trim()));
const row = (name) => rows.find((cells) => cells[1] === `\`${name}\``);

const reviewerFiles = fs.readdirSync(path.join(COMMON, "reviewers")).map((name) => path.join(COMMON, "reviewers", name));

// A section is a heading, bold text that starts a paragraph or a list item, or the name of a table row.
function sections(name) {
  const text = read(path.join(COMMON, name));
  return new Set([
    ...[...text.matchAll(/^#+ (.+)$/gm)].map((match) => match[1]),
    ...[...text.matchAll(/^\| ([^|]+?) \|/gm)].map((match) => match[1]),
    ...[...text.matchAll(/^\s*(?:- |\d+\. )?\*\*([^*]+?)[.:,]?\*\*/gm)].map((match) => flat(match[1]))
  ]);
}

// The two forms of a pointer: "Section" in `FILE.md`, and `FILE.md` "Section".
function pointers(text) {
  const file = "`?(?:\\.claude/skills/workflow-common/)?([A-Z]+(?:-[A-Z]+)*\\.md)`?";
  return [
    ...[...text.matchAll(new RegExp(`"([^"]+)" (?:in |\\()${file}`, "g"))].map((match) => [match[2], match[1]]),
    ...[...text.matchAll(new RegExp(`${file} "([^"]+)"`, "g"))].map((match) => [match[1], match[2]])
  ].filter(([name]) => name !== "CHANGELOG.md" && name !== "SKILL.md");
}

function broken(text) {
  return pointers(flat(text)).filter(([name, label]) => !shared.includes(name) || !sections(name).has(label));
}

test("the index of the workflow reference names each split file, and only those", () => {
  const names = rows.map((cells) => cells[1].replaceAll("`", ""));
  assert.deepEqual(names.toSorted(), shared.filter((name) => name !== "REFERENCE.md").toSorted());
  for (const cells of rows) {
    assert.ok(cells[3], `${cells[1]}: no step reads it`);
    const known = sections(cells[1].replaceAll("`", ""));
    for (const [, label] of cells[2].matchAll(/"([^"]+)"/g)) {
      assert.ok(known.has(label), `${cells[1]}: missing: ${label}`);
    }
  }
});

test("each pointer to the file of a reviewer finds its section there", () => {
  const files = [...shared.map((name) => path.join(COMMON, name)), path.join(SKILLS, "workflow-auto", "SKILL.md"), path.join(COMMON, "poll-reviews.mjs")];
  let count = 0;
  for (const file of files) {
    const text = flat(read(file));
    for (const [, name] of text.matchAll(/reviewers\/([\w-]+\.md)/g)) {
      assert.ok(fs.existsSync(path.join(COMMON, "reviewers", name)), `${file}: missing ${name}`);
    }
    for (const [, label] of text.matchAll(/"([^"]+)" (?:in its file|there says|in (?:the|each) reviewer's file)/g)) {
      count += 1;
      assert.ok(reviewerFiles.some((name) => read(name).includes(`\n## ${label}\n`)), `${file}: missing: ${label}`);
    }
  }
  assert.ok(count >= 5);
});

test("the start of workflow-auto reads the release record, not the release steps or the export recovery", () => {
  assert.match(row("RELEASE-RECORD.md")[3], /start of `workflow-auto`/);
  for (const name of ["RELEASE.md", "EXPORT-RECOVERY.md"]) {
    assert.doesNotMatch(row(name)[3], /start of `workflow-auto`/);
  }
});

test("workflow-auto names RELEASE.md only in its ticket table", () => {
  const start = read(path.join(SKILLS, "workflow-auto", "SKILL.md")).split("\n## Order\n")[0];
  assert.ok(start.includes("`RELEASE-RECORD.md`"));
  assert.ok(!start.includes("`RELEASE.md`"));
});

test("a file whose text counts the steps of another file names that file at its top", () => {
  for (const [name, steps] of [["EXPORT-RECOVERY.md", "EXPORT.md"], ["RELEASE-RECORD.md", "RELEASE.md"]]) {
    const intro = read(path.join(COMMON, name)).split("\n\n")[1];
    assert.match(intro, /\b[Ss]teps?\b/, name);
    assert.ok(intro.includes(`\`${steps}\``), `${name}: its top does not name ${steps}`);
  }
});

test("each pointer to a workflow file finds its section there", () => {
  const files = [
    ...shared.map((name) => path.join(COMMON, name)),
    ...reviewerFiles,
    ...fs.readdirSync(COMMON).filter((name) => name.endsWith(".mjs")).map((name) => path.join(COMMON, name)),
    ...["auto", "branch", "commit", "manual", "pr", "ticket"].map((name) => path.join(SKILLS, `workflow-${name}`, "SKILL.md")),
    path.join(ROOT, "docs", "development.md")
  ];
  const texts = files.map((file) => [path.relative(ROOT, file), read(file)]);
  texts.push(["the hook", JSON.parse(read(path.join(ROOT, ".claude", "settings.json"))).hooks.SessionStart[0].hooks[0].command]);
  for (const [name, text] of texts) {
    assert.deepEqual(broken(text), [], name);
  }
});

test("the pointer check sees a section that moved and a file that is gone", () => {
  assert.deepEqual(broken('("Background calls" in REFERENCE.md)'), [["REFERENCE.md", "Background calls"]]);
  assert.deepEqual(broken('`GONE.md` "Record"'), [["GONE.md", "Record"]]);
  assert.deepEqual(broken('"Record" in `RELEASE-RECORD.md`'), []);
});

// The steps of workflow-manual that are in files of their own, next to its SKILL.md.
const MANUAL = path.join(SKILLS, "workflow-manual");
const stepFiles = fs.readdirSync(MANUAL).filter((name) => name.endsWith(".md") && name !== "SKILL.md");

test("the index names each step file of workflow-manual, and only those, with its sections", () => {
  const items = flat(section.split("`.claude/skills/workflow-manual/`:")[1]).split(" - ").filter((item) => /^`[a-z-]+\.md` holds /.test(item));
  assert.deepEqual(items.map((item) => item.split("`")[1]).toSorted(), stepFiles.toSorted());
  for (const item of items) {
    const name = item.split("`")[1];
    const headings = [...read(path.join(MANUAL, name)).matchAll(/^## (.+)$/gm)].map((match) => match[1].replace(/ \(.*\)$/, ""));
    assert.deepEqual([...item.split(". Read ")[0].matchAll(/"([^"]+)"/g)].map((match) => match[1]), headings, name);
  }
});

test("workflow-manual has a stub for each step file, which covers a checkout from before the split", () => {
  const stubs = read(path.join(MANUAL, "SKILL.md")).split("\n## ").map(flat);
  for (const [name, title] of [["resume.md", "Resume "], ["pr-and-merge.md", "Steps 8, 8b and 9."]]) {
    const stub = stubs.find((text) => text.startsWith(title));
    assert.ok(stub?.includes(`Read \`${name}\`, next to this file`), name);
    assert.match(stub, /from before the split has no such file: its own `SKILL\.md` still holds/, name);
  }
});

test("each pointer in and to a step file of workflow-manual finds its target", () => {
  for (const name of stepFiles) {
    assert.deepEqual(broken(read(path.join(MANUAL, name))), [], name);
  }
  assert.ok(sections("../workflow-manual/pr-and-merge.md").has("Bring the branch up to date"));
  assert.ok(flat(read(path.join(SKILLS, "workflow-auto", "SKILL.md"))).includes('"Bring the branch up to date" in `pr-and-merge.md`'));
  assert.match(flat(read(path.join(COMMON, "EXPORT.md"))), /11\. \*\*Merge\*\* by [^.]*\(`pr-and-merge\.md`\)/);
  assert.match(flat(section), /from before the split has neither file, .*: its own `workflow-manual\/SKILL\.md` still holds these sections/);
  assert.match(flat(read(path.join(MANUAL, "resume.md"))), /a merge of `origin\/main` is not committed yet .* "Bring the branch up to date"/);
  assert.match(
    flat(read(path.join(MANUAL, "resume.md"))),
    /Step 8, 8b or 9, first read .* `pr-and-merge\.md` of the ticket's worktree or, when that worktree is from before the split, in its own `SKILL\.md`/
  );
});

const subagents = read(path.join(COMMON, "REFERENCE.md")).split("\n## Subagents\n")[1].split("\n## ")[0];

test("the subagent table gives each kind of work its model", () => {
  const models = subagents.split("\n").filter((line) => /^\| .* `\w+` \|$/.test(line)).map((line) => line.split("|").slice(1, 3).map((cell) => cell.trim()));
  assert.deepEqual(models, [
    ["Implementation with its tests, `/speckit-bug-fix`, a round's fix to code", "`opus`"],
    ["`/speckit-analyze`", "`opus`"],
    ['The rows of "Commands" in one call, and `/speckit-bug-test`', "`sonnet`"],
    ["The first check of a round's findings, in one call", "`sonnet`"],
    ["The spec review page", "`sonnet`"]
  ]);
});

test("each place in the workflow skills that starts a subagent names its model", () => {
  const starts = {};
  for (const folder of ["auto", "branch", "commit", "common", "manual", "pr", "ticket"].map((name) => path.join(SKILLS, `workflow-${name}`))) {
    for (const name of fs.readdirSync(folder, { recursive: true }).filter((file) => file.endsWith(".md"))) {
      const text = flat(read(path.join(folder, name)));
      assert.equal(text.includes("haiku"), name === "REFERENCE.md", name);
      for (const [start, words] of text.matchAll(/\bin (?:an?|one) ([^.;:]*?)\bsubagents?\b/g)) {
        assert.match(words, /^`(?:opus|sonnet)` $/, `${name}: ${start}`);
        (starts[name] ??= []).push(words.trim());
      }
    }
  }
  assert.deepEqual(starts["BUG-TRIAGE.md"], ["`opus`", "`sonnet`", "`opus`"]);
  assert.deepEqual(starts["PR-REVIEW-LOOP.md"], ["`opus`", "`sonnet`"]);
  assert.deepEqual(starts["EXPORT.md"], ["`sonnet`"]);
  assert.deepEqual(starts["pr-and-merge.md"], ["`sonnet`"]);
  assert.deepEqual(starts["SKILL.md"], ["`opus`", "`opus`", "`sonnet`", "`sonnet`", "`opus`"]);
  assert.deepEqual(starts["REFERENCE.md"], ["`sonnet`", "`opus`", "`sonnet`", "`sonnet`"]);
});

test("Steps 4 to 8b of workflow-manual use the subagent rules", () => {
  const steps = [...read(path.join(MANUAL, "SKILL.md")).split("\n## "), ...read(path.join(MANUAL, "pr-and-merge.md")).split("\n## ")];
  for (const step of ["Step 4.", "Step 5.", "Step 6.", "Step 7.", "Step 8.", "Step 8b."]) {
    assert.match(steps.find((text) => text.startsWith(step) && !text.startsWith("Steps")), /subagent/i, step);
  }
});

test("the subagent rules cover a question, a failure, and a wrong, late or lost report", () => {
  const text = flat(subagents);
  for (const part of [
    "Do not commit, stage, push, write to GitHub, ask the owner, decide a gate or the scope, or start a subagent.",
    "a command or a test fails, stop, change nothing more, and return the question or the failure",
    "A report that fails this check does not count: stop and ask.",
    "The call runs in the background. Keep its task id",
    "When the timer of an implementation or a fix ends first, start it again, 3 times at most.",
    "stop the subagent with `TaskStop` and its task id",
    "start only a check of findings or `/speckit-analyze` once more. For any other work, stop and ask.",
    "An error in the output is a failed check",
    "An answer that stops the work starts no call.",
    "Keep the first output, the work and the task id of the call",
    "`/speckit-bug-test` changes only `test.md`.",
    "With no file, no report is lost",
    "While it runs, wait for it",
    "Do the state check with the file. When it fails, stop and ask.",
    "When it was stopped, or you cannot tell, it is a late report",
    "The result does not count without its report",
    "read `fix.md` and the diff, and handle the status by \"Bug triage\""
  ]) {
    assert.ok(text.includes(part), `missing: ${part}`);
  }
});
