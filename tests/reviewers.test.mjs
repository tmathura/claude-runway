import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = path.join(ROOT, ".claude", "skills");
const COMMON = path.join(SKILLS, "workflow-common");
const read = (...parts) => fs.readFileSync(path.join(...parts), "utf8").replaceAll("\r\n", "\n");
const flat = (text) => text.replace(/\s+/g, " ");

const reference = read(COMMON, "REFERENCE.md");
const list = reference.split("\n## Reviewers\n")[1].split("\n## ")[0];
const [local, online] = list.split("\n**Online reviewers**");
const rows = (text) =>
  [...text.matchAll(/^\| ([^|]+) \| `([^`|]+)` \| `(reviewers\/[\w-]+\.md)` \| ([^|]+) \|$/gm)].map(([, , record, file, missing]) => ({ record, file, missing }));
const LOCAL = rows(local);
const ONLINE = rows(online);
const names = (kind) => list.match(new RegExp(`^- ${kind}: (.+)\\.$`, "m"))[1].split("; ");
const parts = (file) => read(COMMON, file).split(/^## /m).slice(1).map((part) => [part.split("\n")[0], part.split("\n").slice(1).join("\n").trim()]);

test("each reviewer has one row and one file, and a record name of its own", () => {
  assert.deepEqual(LOCAL.map((row) => row.record), ["Codex", "Copilot CLI"]);
  assert.deepEqual(ONLINE.map((row) => row.record), ["Copilot (GitHub)", "CodeRabbit"]);
  const files = fs.readdirSync(path.join(COMMON, "reviewers")).map((name) => `reviewers/${name}`);
  assert.deepEqual([...LOCAL, ...ONLINE].map((row) => row.file).toSorted(), files.toSorted());
});

test("each reviewer file has the sections of its kind, in order, each with text", () => {
  for (const [kind, reviewers] of [["Local", LOCAL], ["Online", ONLINE]]) {
    for (const { file, record } of reviewers) {
      assert.ok(read(COMMON, file).startsWith(`# reviewer: ${record}\n`), file);
      assert.deepEqual(parts(file).map(([name]) => name), names(kind), file);
      for (const [name, text] of parts(file)) {
        assert.ok(text, `${file}: no text in ${name}`);
      }
    }
  }
});

test("the list has the steps to add and to remove a reviewer, and the removed ones", () => {
  assert.match(list, /\n\*\*Add a reviewer:\*\*\n\n1\. /);
  assert.match(list, /\n\*\*Remove a reviewer:\*\*\n\n1\. /);
  const removed = list.split("\n**Removed reviewers:**")[1].trim();
  if (removed !== "none.") {
    const items = removed.split(/^- /m).slice(1).map((item) => item.match(/^(.+?): \S/)?.[1]);
    assert.ok(items.length > 0 && items.every(Boolean));
    for (const name of items) {
      assert.ok(![...LOCAL, ...ONLINE].some((row) => row.record === name), `${name} still has a row`);
    }
  }
});

test("each path that Outside this file names exists", () => {
  for (const { file } of [...LOCAL, ...ONLINE]) {
    const paths = [...parts(file).at(-1)[1].matchAll(/`((?:\.claude|docs|scripts|tests)\/[^`]+)`/g)].map((match) => match[1]);
    assert.ok(paths.length > 0, file);
    for (const name of paths) {
      assert.ok(fs.existsSync(path.join(ROOT, name)), `${file}: missing ${name}`);
    }
  }
});

test("each local reviewer file says how to recover a call", () => {
  const text = flat(read(COMMON, "REVIEW-LOOP.md").split("\n**Wait and recover.**")[1].split("\n### ")[0]);
  for (const part of ["600000 ms", "Do not start the review again", "status --json`", "status <id> --wait`", "result <id>`"]) {
    assert.ok(text.includes(part), `missing: ${part}`);
  }
  for (const { file } of LOCAL) {
    assert.ok(flat(Object.fromEntries(parts(file))["Wait and recover"]).includes('"Wait and recover" in `REVIEW-LOOP.md`'), file);
  }
});

test("the Copilot file on GitHub says what a finding in a review body is", () => {
  const text = flat(Object.fromEntries(parts("reviewers/copilot-github.md"))["Read its review"]);
  assert.match(text, /these are findings: .*"Previously missed".*"Needs a closer look" that names a defect.*"open issues" list/);
  assert.match(text, /only in the summary table or under "Files not reviewed" is no finding/);
});

const prLoop = read(COMMON, "PR-REVIEW-LOOP.md");

test("the rule texts agree on a rate-limited CodeRabbit", () => {
  const wait = (file) => flat(Object.fromEntries(parts(file))["Wait and retry"]);
  const step2 = flat(prLoop.split("\n2. ")[1].split("\n3. ")[0]);
  for (const [text, part] of [
    [wait("reviewers/coderabbit.md"), "`--no-coderabbit`"],
    [wait("reviewers/coderabbit.md"), "skip CodeRabbit for this head"],
    [wait("reviewers/coderabbit.md"), ".output.summary"],
    [wait("reviewers/coderabbit.md"), "the title or the first line of the summary"],
    [wait("reviewers/coderabbit.md"), "Do this wait once for each head. When that poll times out, it is a timeout"],
    [flat(prLoop), 'Each time a reviewer becomes not available, read "Wait and retry" of each reviewer that was skipped for this head again'],
    [ONLINE.find((row) => row.record === "CodeRabbit").missing, "Goes on without a rate-limited one"],
    [ONLINE.find((row) => row.record === "CodeRabbit").missing, "as long as Copilot (GitHub) reviews the head"],
    [flat(read(SKILLS, "workflow-auto", "SKILL.md")), 'A rate-limited online reviewer is skipped for the head or waited for, only as "Wait and retry" in its file says'],
    [step2, 'Read "Wait and retry" in the file of each one first'],
    [wait("reviewers/copilot-github.md"), '"Wait and retry" in `reviewers/coderabbit.md`']
  ]) {
    assert.ok(text.includes(part), `missing: ${part}`);
  }
});

test("the PR review loop starts with request, wait and read, and its thread query still pages", () => {
  const steps = [...prLoop.matchAll(/^(\d)\. (?:\*\*)?(\w+)/gm)].map((match) => `${match[1]} ${match[2]}`);
  assert.deepEqual(steps, ["1 Request", "2 Wait", "3 Read", "4 Check", "5 Run", "6 Review", "7 Push", "8 Reply", "9 If"]);
  for (const part of ["reviews(last:100)", "reviewThreads(last:100)", "comments(first:100)", "read the earlier ones too (`before:`", "startCursor"]) {
    assert.ok(flat(prLoop).includes(part), `missing: ${part}`);
  }
});

test("each step number of the PR review loop in another file is the new one", () => {
  const loop = flat(read(COMMON, "REVIEW-LOOP.md"));
  for (const [text, part] of [
    [flat(reference), "`PR-REVIEW-LOOP.md` steps 5 and 6"],
    [flat(reference), "step 7 of the PR review loop"],
    [flat(read(COMMON, "EXPORT.md")), "Steps 5 and 6 of the loop"],
    [flat(prLoop), "skip steps 5 to 7: reply and resolve (step 8)"],
    [flat(prLoop), "local review loop in step 5"],
    [loop, "(step 5 in `PR-REVIEW-LOOP.md`)"],
    [loop, "the commit of step 6 in `PR-REVIEW-LOOP.md`"]
  ]) {
    assert.ok(text.includes(part), `missing: ${part}`);
  }
  assert.doesNotMatch(loop, /step 4 (?:of the PR review loop|in `PR-REVIEW-LOOP)/);
});

test("no other workflow text names a reviewer", () => {
  const files = [
    path.join(ROOT, "CLAUDE.md"),
    path.join(ROOT, "docs", "development.md"),
    path.join(ROOT, ".specify", "memory", "constitution.md"),
    path.join(ROOT, ".claude", "settings.json"),
    ...fs.readdirSync(SKILLS).filter((name) => name.startsWith("workflow-")).flatMap((name) =>
      fs.readdirSync(path.join(SKILLS, name)).filter((file) => file.endsWith(".md")).map((file) => path.join(SKILLS, name, file)))
  ];
  for (const file of files) {
    // The name of the ruleset and of a repo are fixed names, not the tool that a step runs.
    const text = read(file).replace(list, "").replaceAll("Protect main + Copilot review", "").replaceAll("tmathura/copilot-plugin-cc", "");
    assert.deepEqual(text.match(/.*(?:codex|copilot|coderabbit).*/gi), null, path.relative(ROOT, file));
  }
});
