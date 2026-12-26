import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { git, initGitRepo, makeTempDir, run } from "./helpers.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = path.join(ROOT, ".claude", "skills");
const COMMON = path.join(SKILLS, "workflow-common");
const read = (file) => fs.readFileSync(file, "utf8");
const SCAN = '"A missing CodeQL scan" in `REFERENCE.md`';
const OUTGOING = '"Each outgoing text" in `SENSITIVE-TEXT.md`';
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

test("the export PR says the result of its last check only after the check, and merges only with its exact title", () => {
  const [steps, body] = read(path.join(COMMON, "EXPORT.md")).split("**The export PR body.**").map(flat);
  assert.match(body, /Not checked yet: `npm run history -- export --export-base origin\/main` runs just before the merge\./);
  assert.doesNotMatch(body, /ended with exit 0/);
  const [, ten, eleven] = /( 10\. \*\*Prove.*)( 11\. \*\*Merge\*\*.*) 12\. /.exec(steps);
  for (const part of [
    /First do the title check .* Then run: /,
    /Only after exit 0 and an empty status, replace the `Not checked yet:` line/,
    /Before steps 5 to 9 run again, also after the merge of `main` in step 11, first put the `Not checked yet:` line back\./,
    /do both checks of `SENSITIVE-TEXT\.md` .*\(the scan must end with exit 0\)/,
    /A check that does not pass, or a second failure, is a failed export: there is no merge\./,
    /must give exactly the title .* `\[#<n>\] Export the history of #<n>`, and the base `main`\./,
    /Set another title right .* read both again\. When they still differ, or when a read or an edit fails twice, the export failed: there is no merge\./
  ]) {
    assert.match(ten, part);
  }
  assert.match(eleven, /Just before the merge command, do the title check of step 10 again\./);
});

const recovery = (name) => read(path.join(COMMON, "RECOVERY.md")).split(`\n## ${name}\n`)[1].split("\n## ")[0];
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
    "The call runs in the background. Start a background timer with it: `exec sleep 7200` for an implementation or a fix, `exec sleep 1800` for all other work.",
    "stop the subagent with `TaskStop` and its task id",
    "An error in the output is a failed check",
    "An answer that stops the work starts no call.",
    "After `/speckit-bug-test`, only the line of `test.md` may differ.",
    "only a check of findings or `/speckit-analyze` starts once more, after the state check passes. For any other work, stop and ask."
  ]) {
    assert.ok(text.includes(part), `missing: ${part}`);
  }
  assert.ok(text.includes('"A lost report" in `RECOVERY.md`'));
  const lost = flat(recovery("A lost report"));
  for (const part of [
    "a subagent can still run: wait for it",
    "A stopped subagent is a late one, as above.",
    "After an implementation or a fix, or when you cannot tell how the subagent ended, stop and ask.",
    "do the state check, and only when it passes do the work again",
    "When the state from before the call is lost too, stop and ask."
  ]) {
    assert.ok(lost.includes(part), `missing: ${part}`);
  }
});

test("each workflow skill says once what to do in a case that it does not cover", () => {
  const names = fs.readdirSync(SKILLS).filter((name) => /^workflow-|^spec-review-page$/.test(name) && fs.existsSync(path.join(SKILLS, name, "SKILL.md")));
  assert.equal(names.length, 7);
  for (const name of names) {
    assert.equal(flat(read(path.join(SKILLS, name, "SKILL.md"))).split("A case not covered here: stop and ask.").length - 1, 1, name);
  }
  assert.match(flat(read(path.join(SKILLS, "workflow-auto", "SKILL.md"))), /A case not covered here: stop and ask\. In this skill, [^.]* that is Not done\./);
});

test("the page build checks the links first, and a failed one goes to its recovery section", () => {
  const steps = read(path.join(COMMON, "REFERENCE.md")).split("\nTo build the page:\n")[1].split("\n## ")[0];
  const [first, second] = steps.split(/^\d\. /m).slice(1).map(flat);
  assert.match(first, /^Run the link check .*`git restore .*`rm -f -- /);
  assert.match(first, /If the fetch, the restore or the delete fails: "A failed page build" in `RECOVERY\.md`/);
  assert.match(second, /failed build: "A failed page build" in `RECOVERY\.md`/);
  assert.equal(flat(steps).split('"A failed page build" in `RECOVERY.md`').length - 1, 2);
  const failed = flat(recovery("A failed page build"));
  for (const part of [
    "The fetch, the restore or the delete of step 1 fails: stop and report.",
    "**Retry (Recommended)** / **Abort**",
    "start again at step 1, with its link check"
  ]) {
    assert.ok(failed.includes(part), `missing: ${part}`);
  }
});

test("workflow-auto keeps the trigger of the export recovery, and the recovery keeps the order", () => {
  const trigger = flat(read(path.join(SKILLS, "workflow-auto", "SKILL.md")).split("\n**After a summary, the history export.**")[1].split("\n\n")[0]);
  for (const part of [
    "an open export record of this session",
    'an "export in progress" line in the report',
    'a "Done" ticket whose entry gives no outcome of its export',
    'follow "The order in workflow-auto" in `EXPORT-RECOVERY.md`'
  ]) {
    assert.ok(trigger.includes(part), `missing: ${part}`);
  }
  const order = read(path.join(COMMON, "EXPORT-RECOVERY.md")).split("\n## The order in workflow-auto\n")[1].split("\n## ")[0];
  assert.deepEqual([...order.matchAll(/^  - (closed|no record|open)\b/gm)].map((match) => match[1]), ["closed", "no record", "open"]);
});

// Git Bash on Windows has sh too. A machine without it still runs the other tests; CI must run this one.
const noShell = run("sh", ["-c", "exit 0"]).error?.code === "ENOENT" && !process.env.CI;

test("the state check of a subagent shows each kind of change", { skip: noShell && "no sh" }, () => {
  const command = subagents.split("```bash\n")[1].split("\n```")[0];
  const repo = makeTempDir();
  initGitRepo(repo);
  git(repo, "config", "core.autocrlf", "false");
  const write = (name, text) => fs.writeFileSync(path.join(repo, name), text);
  const state = () => {
    const result = run("sh", ["-c", command], { cwd: repo });
    assert.equal(result.stderr, "");
    return result.stdout.trimEnd().split("\n");
  };
  write("a.txt", "a\n");
  write("b.txt", "b\n");
  git(repo, "add", "a.txt", "b.txt");
  git(repo, "commit", "-m", "start");
  write("a.txt", "edited\n");
  write("new file.txt", "new\n");
  const before = state();
  assert.deepEqual(before.slice(3).map((line) => line.replace(/^\w+ /, "")).toSorted(), ["a.txt", "new file.txt"]);
  assert.deepEqual(state(), before);

  write("a.txt", "a\n");
  assert.deepEqual(state().slice(3).map((line) => line.replace(/^\w+ /, "")), ["new file.txt"], "a reverted edit");
  write("a.txt", "edited\n");
  fs.renameSync(path.join(repo, "new file.txt"), path.join(repo, "other.txt"));
  assert.notDeepEqual(state(), before, "a renamed file");
  fs.renameSync(path.join(repo, "other.txt"), path.join(repo, "new file.txt"));
  fs.rmSync(path.join(repo, "b.txt"));
  assert.ok(state().includes("gone b.txt"), "a deleted file");
  git(repo, "restore", "b.txt");
  assert.deepEqual(state(), before);
  if (process.platform !== "win32") {
    for (const name of ["a.txt", "b.txt", "new file.txt"]) {
      fs.chmodSync(path.join(repo, name), 0o755);
      assert.notDeepEqual(state(), before, `the mode of ${name}`);
      fs.chmodSync(path.join(repo, name), 0o644);
    }
  }

  git(repo, "add", "a.txt");
  assert.notEqual(state()[2], before[2], "a staged file");
  git(repo, "commit", "-m", "more");
  assert.notEqual(state()[0], before[0], "a commit");
  fs.rmSync(repo, { recursive: true, force: true });
});

test("an export marks a running test in its record, and the recovery reads the mark", () => {
  const steps = flat(read(path.join(COMMON, "EXPORT.md")));
  assert.match(steps, /5\. \*\*Test\.\*\* Write `testing: yes` in the record\. .* take the line out when its report passes\. When one of these two writes fails, the export failed\./);
  assert.match(steps, /9\. \*\*Run the PR review loop\*\* .* Where the loop runs the commands, do step 5 above/);
  assert.match(steps, /11\. \*\*Merge\*\* .* Then do step 5, commit with/);
  assert.match(
    flat(read(path.join(COMMON, "EXPORT-RECOVERY.md"))),
    /has `testing: yes` and no `failed:`, handle the report .* write `failed:` with that reason\. When one of these writes fails, stop the resume/
  );
});

test("the workflow skills keep the guards that a cleanup once removed", () => {
  for (const [file, start, parts] of [
    ["workflow-common/REVIEW-LOOP.md", "### The spec review page is not reviewed", [
      "git grep -L -e '^<!-- spec-review-page: generated by' $(git rev-list origin/main..HEAD) $(git merge-base origin/main HEAD) -- ':(top)<page>'",
      "git grep -L --untracked --no-exclude-standard -e '^<!-- spec-review-page: generated by' -- ':(top)<page>'",
      "When a version is listed, the page is reviewed like any other file."
    ]],
    ["workflow-common/REVIEW-LOOP.md", "**Resume.**", ["when no new loop of Step 7 starts and Step 8 is done for the last one"]],
    ["workflow-common/REVIEW-LOOP.md", "**A range with nothing to review.**", [
      "`git log --first-parent --format=%h <sha>^..HEAD -- ':(top)' ':(top,exclude)<page>'` succeeds and prints nothing",
      "The two then count as `approve`",
      "`code-review: skipped, every commit exempt`",
      "`docs check: skipped, every commit exempt`"
    ]],
    ["workflow-common/REVIEW-LOOP.md", "## Local review loop", [
      'The rules of "Background calls" (below) for a call that failed or was stopped hold for these calls too.'
    ]],
    ["workflow-auto/SKILL.md", "\n| The plan's Constitution Check", ['marks a principle "not met" (it needs the owner\'s approval) | Not done |']],
    ["workflow-ticket/SKILL.md", "\n3. ", ["say that `#<n>` exists, so this skill must not be run again to create it."]],
    ["workflow-ticket/SKILL.md", "- The new names are set.", [
      "the `**Feature Branch**` and `**Branch**` lines that held the bare name hold `NNN-<name>`, and `feature_directory` in `$MAIN/.specify/feature.json` is `.specify/specs/NNN-<name>`."
    ]],
    ["workflow-pr/SKILL.md", "## Find the PR", [
      '`gh pr list --head "<branch>" --base main --state all --limit 100 --json number,state,url,isDraft,isCrossRepository`',
      "A command that fails is tried once more. After a second failure, or when the list has 100 PRs and can be cut off, stop and report.",
      "Leave out each PR from a fork (`isCrossRepository` true).",
      "Never edit or reopen a closed or merged PR."
    ]],
    ["workflow-pr/SKILL.md", "**PR already open:**", ["only if the scope changed or the check corrected it"]],
    ["workflow-common/RELEASE.md", "**Waits.**", ["a find in the summary file or the notes preview, a preview that fails twice or is empty"]],
    ["workflow-pr/SKILL.md", "## Create or update", ['Do "Find the PR" again just before you create or edit']],
    ["workflow-pr/SKILL.md", "\n4. ", [
      "This skill never commits",
      "`git status --porcelain --untracked-files=all`",
      "A tracked change, staged or not, or an untracked file that this ticket made: stop, and name each file.",
      "An untracked file in the ticket's planning folder, or one that you cannot place, counts as the ticket's.",
      "Any other untracked file: go on, and list it in the report"
    ]],
    ["workflow-pr/SKILL.md", "\n6. ", ["Not on an export branch: the page step"]],
    ["workflow-commit/SKILL.md", "- When `workflow-manual` passed a file list", [
      "For the page commit (the list is only the generated `review.md` of the page step), do not ask about untracked files"
    ]],
    ["workflow-manual/pr-and-merge.md", "## Step 8. Push and PR", [
      "Then it is a new Step 4 change: go on at Step 5",
      "Never commit an untracked file when it is not clear that this ticket made it and needs it",
      "A file that is not the ticket's must leave the planning folder before the push"
    ]],
    ["workflow-common/PR-REVIEW-LOOP.md", "\n6. ", ["and the list of the files that the round changed, new ones too", "With no change to commit, make no commit"]],
    ["workflow-common/PR-REVIEW-LOOP.md", "\n7. ", ["go back to step 4 with it. It counts as a change there, so steps 5 to 7 run."]],
    ["workflow-auto/SKILL.md", "\n| Untracked files that this ticket did not create", ["At a push and its page commit: go on", "Otherwise: Not done"]],
    ["workflow-common/REFERENCE.md", "`<folder>` is the ticket's own planning folder", [
      "every change of the folder's Markdown must be in a commit already",
      "When one is not, do not commit it here: Step 8, or step 7 of the PR review loop, says where it goes."
    ]],
    // Each step that writes a text to GitHub or into a commit names its check.
    ["workflow-common/SENSITIVE-TEXT.md", "**Each outgoing text.**", [
      "just before the command that writes it, and again before each later edit"
    ]],
    ["workflow-common/SENSITIVE-TEXT.md", "\n`--merge-message` also finds", [
      "Write the text only after the scan ended with exit 0 and the read found nothing.",
      "Exit 2 means that the check did not run to its end. Both stop the write.",
      "After each change of the text, do both checks again.",
      "A secret in a text that is on GitHub already is public: add it to the hold file, stop"
    ]],
    ["workflow-common/SENSITIVE-TEXT.md", "**The hold file.**", ["or push protection refused a push. Start no ticket, go on with none, make no ticket branch, and push or merge no export.", "the case (`public secret`, `public secret (exit 4)` or `refused push`)", "never replace the file", "a refused push has no secret in its commits any more, or its branch is deleted, and one of an export branch also meets the rule for a public secret.", "a public secret is revoked and its text is gone from GitHub; with `exit 4`, it is revoked, and a session that got this answer has added the finds of the copy to `history-acknowledged.json`"]],
    ["workflow-common/SENSITIVE-TEXT.md", "**Push protection.**", ["first add an entry to `$WT_ROOT/history-hold.md`", "Never push again, also not after a fix, and never bypass the block."]],
    ["workflow-common/SENSITIVE-TEXT.md", "**The prompt of a reviewer.**", ["Never put a session transcript or a memory file in it."]],
    ["workflow-common/REFERENCE.md", "- **Folder line:**", ["Before each edit of an issue, check the text", OUTGOING]],
    ["workflow-common/REFERENCE.md", "## Questions to the user", ["Never offer these for a push that push protection refused"]],
    ["workflow-common/REFERENCE.md", "\n1. Write `<scratchpad>/blind-plan-<n>.md`", ["This never holds for a session transcript or a memory file"]],
    ["workflow-common/REFERENCE.md", "\n5. When the plan review loop ends", ["Check the whole body before this edit too", OUTGOING]],
    ["workflow-common/REFERENCE.md", "- **Check for sensitive text**", ["with `--merge-message`", OUTGOING]],
    ["workflow-common/PR-REVIEW-LOOP.md", "\n3. **Read everything.**", ["Check its text first", OUTGOING]],
    ["workflow-common/PR-REVIEW-LOOP.md", "\n8. ", ["the reply to a file, check it", OUTGOING]],
    ["workflow-common/RELEASE.md", "**Table.**", ["Check the text before a post and before an edit", OUTGOING, "Replace a find before the table goes to GitHub or into the record."]],
    ["workflow-common/RELEASE.md", "--jq .body\n```\n", ["After a second failure, or with an empty file, do not publish", "Check the summary file and the preview before you publish", OUTGOING]],
    ["workflow-common/EXPORT-RECOVERY.md", "\n   3. The record has `failed:`", ["`failed: secret (exit 4)` when the newest entry of the file says `exit 4`"]],
    ["workflow-common/EXPORT.md", "   - 4: a secret is public on GitHub", ["First make the copy and the entry in the hold file that \"Sensitive text\" in `SENSITIVE-TEXT.md` gives for exit 4, then write `failed: secret (exit 4)` in the record"]],
    ["workflow-common/EXPORT.md", "\n7. ", ["First look for the hold file again", "(it writes the hold file first), then write `failed: push protection` in the record. No later step pushes again."]],
    ["workflow-common/EXPORT.md", "Only after exit 0 and an empty status", ["on the body file, with `--merge-message`"]],
    ["workflow-common/EXPORT.md", "\n11. ", [
      "A secret or a private detail that merge point 1 finds in the PR text is a failed export too: handle it as such a find of step 9, with the same `failed:` value and the same closing comment.",
      "do the title check of step 10 again. Look for the hold file too: when it exists, the export failed.",
      "as `workflow-commit` step 6 writes and checks it), look for the hold file once more"
    ]],
    ["workflow-common/EXPORT-RECOVERY.md", "**A failed export** (any", ["Check the text of the comment first", OUTGOING]],
    ["workflow-common/EXPORT-RECOVERY.md", '- For an "export in progress" line', ["With `failed: push protection`, tell the owner and stop the run early"]],
    ["workflow-common/BUG-TRIAGE.md", "- **Input:**", ["The check of the staged files in `workflow-commit` step 3 covers the bug folder too."]],
    ["workflow-branch/SKILL.md", "\n2. ", ["When `$WT_ROOT/history-hold.md` exists, stop: make no branch and no worktree"]],
    ["workflow-common/SENSITIVE-TEXT.md", "- **On exit 4:**", ["copy the `--finds` file to `$WT_ROOT/history-finds-<n>.json`, add a `public secret (exit 4)` entry that names this copy to the hold file (below), stop, and tell the owner at once"]],
    ["workflow-ticket/SKILL.md", "\n1. ", ["the title to `<scratchpad>/issue-title.txt`. Check both files", OUTGOING, "A find stops the creation"]],
    ["workflow-ticket/SKILL.md", "- Set the folder line in the issue.", ["Only when you changed the body, check it", OUTGOING]],
    ["workflow-commit/SKILL.md", "**Check what is staged for sensitive text.**", ["After a find is removed, stage the file again (`git add -- <file>`) and run both checks again"]],
    ["workflow-commit/SKILL.md", "\n6. ", ["Check this file", OUTGOING, "with `--merge-message`"]],
    ["workflow-pr/SKILL.md", "## Push", ["First look for the hold file", "on each branch: when it exists, stop and report.", "never push again, also not after a fix"]],
    ["workflow-pr/SKILL.md", "\n4. **Check the body", ["for an open PR whose title stays, the present one", "`npm run history -- scan --merge-message", "and read both"]],
    ["workflow-manual/SKILL.md", "## Input", ["First look for the hold file", "tell the owner and stop, before any plan or branch"]],
    ["workflow-manual/SKILL.md", "- **A ticket id with no branch:**", ["Check the new title and body before the edit", OUTGOING]],
    ["workflow-manual/SKILL.md", "- When the scope of the ticket changes", [OUTGOING]],
    ["workflow-manual/pr-and-merge.md", "\n4. Step 5 on the staged merge", ["the check of the staged files of `workflow-commit` step 3", "check the message as its step 6 says"]],
    ["workflow-manual/pr-and-merge.md", "\n1. Keep the `headRefOid`", [
      "check the title and the body of the PR as they are on GitHub now",
      "with `--merge-message`",
      "When the command fails or the file is empty, try once more. After a second failure, do not merge",
      "add the word to `$WT_ROOT/history-terms.txt`, so that no export copies it",
      "Do not edit the PR in these two cases: the owner decides that.",
      "When the only find is words that skip CI, correct the text in a file, check that file, and only then run `gh pr edit`",
      "A secret in that text is public already: add it to the hold file"
    ]],
    ["workflow-auto/SKILL.md", "Before the queue, and again before each ticket", ["look for the hold file", "stop the run before any branch is made"]],
    ["workflow-auto/SKILL.md", "\n| Step 9 point 1: the text of the ticket's own PR on GitHub", ["has a secret or a private detail | Not done, and do not edit the PR text. Tell the owner at once in chat and with `PushNotification`", "For a secret, post no comment on GitHub other than `workflow-auto: made draft`"]],
    ["workflow-auto/SKILL.md", "\n| Push protection refuses a push", ["Never retry and never bypass.", "Both stop the run early."]],
    ["workflow-auto/SKILL.md", "\n| A step skill fails", ["Never retry after push protection refused a push"]],
    ["workflow-auto/SKILL.md", "\n| The export PR fails", ["except after a push that push protection refused"]],
    ["workflow-auto/SKILL.md", "\n3. Comment `workflow-auto: waits for the owner`", ["Check the text before you post it", OUTGOING]],
    ["workflow-auto/SKILL.md", "**New tickets.**", ["after the check of the text", OUTGOING]],
    ["workflow-manual/SKILL.md", "### The state of the ticket", [
      "before the issue is edited or assigned, and before you look for a branch or enter a worktree",
      "starts with `feature/<n>-` or `bugfix/<n>-`",
      "Leave out each PR from a fork (`isCrossRepository` true).",
      "After a second failure, or when the list has 1000 PRs and can be cut off, stop and report."
    ]],
    ["workflow-manual/SKILL.md", "\n| closed | one is merged", ['"A merged ticket" in `resume.md`']],
    ["workflow-manual/SKILL.md", "\n| closed | none is merged", ["Stop and report", "Change nothing: no edit, no assignment, no branch"]],
    ["workflow-manual/SKILL.md", "\n| open | none is merged", ["Go on below"]],
    ["workflow-manual/SKILL.md", "\n| open | one is merged", ["ask (below)"]],
    ["workflow-manual/SKILL.md", "- **Finish the merged PR:**", ["An open PR and any other branch of the ticket stay as they are"]],
    ["workflow-manual/SKILL.md", "\nNew work with no open PR", ["gets a new ticket", "name each branch of the ticket that has no merged PR"]],
    ["workflow-manual/SKILL.md", "- **Go on with the open PR:**", ["on the branch of that PR", "The report names the merged PR"]],
    ["workflow-manual/resume.md", "- **An export that merged already**", ["leave them, report them, and go on", "Leave out the rerun of that step"]],
    ["workflow-manual/resume.md", "- **An export that did not merge**", ["Report the PR, the branch and the worktree."]],
    ["workflow-auto/SKILL.md", "\nA ticket that only waited in the queue", ["A merged ticket gets none of them, except in the row for an open issue with a merged PR"]],
    ["workflow-auto/SKILL.md", "\n4. After a release run that point 3 started", ["also one that Setup ended", "for its merge commit, before the first ticket and before an early stop"]],
    ["workflow-auto/SKILL.md", "**New tickets.**", ["Leave out a red CI run on `main`"]],
    ["workflow-auto/SKILL.md", "**A red CI run on `main`.**", [
      "of the merge commit of its export PR, and of the merge commit of a release run at the start of the run",
      "step 12 of `EXPORT.md` or the report has a result for the commit, take that result",
      "also when Setup ended the release run before step 4",
      "is not finished, only read the CI run and do not rerun it",
      "first check the other commits and do the other defects too",
      "When a read or a search that a case needs fails twice, make no fix ticket"
    ]],
    ["workflow-auto/SKILL.md", "\n1. The PR's release run record", ["with `fix ticket: creating` and no number, or with neither: make no fix ticket", 'List each red run under "For you"']],
    ["workflow-auto/SKILL.md", "\n2. The PR raised the mod version", ["cannot be found or read, or is the record of another session that is not finished: make no fix ticket", 'List each red run under "For you", and stop the run early.']],
    ["workflow-auto/SKILL.md", "\n3. The newest commit on `main` whose CI run has finished", ["is a later one than this commit, and its run ended with `success`", "Make no fix ticket"]],
    ["workflow-auto/SKILL.md", "\n4. The owner has an open ticket for the same failure", ["it is the fix ticket", "after the check of the text", OUTGOING]],
    ["workflow-auto/SKILL.md", "\n5. The owner has another ticket for the same failure", ["make no second one", "stop the run early", "An issue from anyone else does not count"]],
    ["workflow-auto/SKILL.md", "\n6. Otherwise create the fix ticket", ["one for each defect", "do not retry it, and make no other ticket for this defect", 'List each red run under "For you", and stop the run early.']],
    ["workflow-auto/SKILL.md", "\n| A step skill fails", ["never retry `workflow-ticket` for the fix ticket of a red CI run"]],
    ["workflow-common/REFERENCE.md", "\n1. **Look** after the PR is opened and after each push to it", ["--json databaseId --jq length", "still 2 minutes after the push means that the scan is missing"]],
    ["workflow-common/REFERENCE.md", "\n2. **Start it** only when the online reviewers are done", ["`Start the CodeQL scan of the PR`"]],
    ["workflow-common/REFERENCE.md", "\n3. **The reviews stay valid.**", ["its only parent is a reviewed head", "git diff --quiet <reviewed head> HEAD", "also after a resume"]],
    ["workflow-common/REFERENCE.md", "\n4. **Twice at most.**", ["Before each empty commit, also after a resume, count the ones on top of the branch", "until it is 30 minutes old", "Stop and ask."]],
    ["workflow-common/PR-REVIEW-LOOP.md", "\n1. **Request.**", ["an empty commit that counts as reviewed", "go on at step 3"]],
    ["workflow-commit/SKILL.md", "\n`--allow-empty` as the first word", ["the commit that starts a missing CodeQL scan"]],
    ["workflow-common/PR-REVIEW-LOOP.md", "\n9. If you pushed", [SCAN, "That push alone starts no new round."]],
    ["workflow-common/PR-REVIEW-LOOP.md", "\nThe loop ends only when", [SCAN]],
    ["workflow-common/PR-REVIEW-LOOP.md", "- Every finding left for that head was rejected", ["except an empty commit that only started the CodeQL scan"]],
    ["workflow-manual/pr-and-merge.md", "When it stays `BLOCKED` with every", ["start a missing one", '"A missing CodeQL scan" in REFERENCE.md']],
    ["workflow-common/EXPORT.md", "- The commit that starts a missing CodeQL scan", ["Write its SHA to `commits:` before the push", "the export failed"]],
    ["workflow-auto/SKILL.md", "\n| Step 9, the PR is not ready", ["only when both empty commits of that section start no scan"]],
    ["workflow-manual/pr-and-merge.md", "- `gh pr view <n> --json state,isDraft", ["baseRefName", "the base `main`"]],
    ["workflow-manual/pr-and-merge.md", "\nAnother base than `main`", ["do not merge. Stop and report it."]],
    ["workflow-manual/pr-and-merge.md", "**The CI wait.**", ["exec gh pr checks <n> --watch --interval 30", "exec sleep 1800"]],
    ["workflow-manual/pr-and-merge.md", "- The watch ends first:", ["start it again under the same timer"]],
    ["workflow-manual/pr-and-merge.md", "- The timer ends first:", ["stop the watch, and read",'"CI did not end in 30 minutes"', "**Wait again (Recommended)** / **Stop**"]],
    ["workflow-manual/pr-and-merge.md", "\n1. This PR caused a failure, or the cause is not clear", ["**Fix first**"]],
    ["workflow-manual/pr-and-merge.md", "\n2. Every failed job was cancelled, got no runner", ["`attempt` is `1`", "`gh run rerun <run id> --failed`", "When the command fails or `attempt` stays `1`, take case 3."]],
    ["workflow-manual/pr-and-merge.md", "\n3. The same, and `attempt` is `2` or higher", ["the rerun is used up, also when an earlier session used it", "the failure is real"]],
    ["workflow-manual/pr-and-merge.md", "\n2. Read `gh pr view <n> --json baseRefName", ["it must print `main`. Then run"]],
    ["workflow-manual/pr-and-merge.md", "\n3. Whatever exit code point 2 gave", ["`MERGED` and the base `main`"]],
    ["workflow-common/EXPORT.md", "A CI wait that runs out", ["a failed check of case 1 or 3", "another base than `main` is a failed export"]],
    ["workflow-common/EXPORT-RECOVERY.md", "1. This run's PR is `MERGED`", ["gh pr view <pr> --json baseRefName", "Go on only when it prints `main`", "keep the record as it is", "give the owner notice of this case (below)"]],
    ["workflow-auto/SKILL.md", "\n| Step 9 point 3: the PR merged into another base", ["stop the run early"]],
    ["workflow-manual/SKILL.md", "- **an open requirement** comes up", ["a question of `/speckit-clarify`", "Never answer it with a guess"]],
    ["workflow-manual/SKILL.md", "- **drift:**", ["less scope, more scope", "another approach", "an acceptance criterion turns out to be wrong"]],
    ["workflow-manual/SKILL.md", "- **a finding changes the scope:**", ["adds a dependency", "changes a requirement or a contract", "a change of the constitution", "outside the issue that the ticket cannot do without", "breaks a requirement, a contract or a decision is a normal fix"]],
    ["workflow-manual/SKILL.md", "An answer that the owner gave already to the same question", ["with the same facts, counts", "unless the step says to ask again", "holds only for the commit that it was given for", "whose author is the owner of the repo", "or another person wrote is no answer"]],
    ["workflow-common/REFERENCE.md", "- **confirmed**", ["never applied without the owner's answer", "only brings the code back to a requirement or a contract is not"]],
    ["workflow-auto/SKILL.md", "\n| An open requirement", ["Not done. The comment names the question"]],
    ["workflow-auto/SKILL.md", "\n| Drift", ["Not done. The comment names the question"]],
    ["workflow-auto/SKILL.md", "\n| A finding changes the scope", ["Not done. The comment names the finding, the question"]],
    ["workflow-common/REVIEW-LOOP.md", "- **The record.**", [
      "also a round with no finding or no fix", "first writes the record of that round", "`loop ended: <reason>` for each end condition", "`verdict unknown`, never `approve`",
      "`wrong` (it is not true), `out of scope`, `by design`, `rare case`, `wording only` or `other`", "It ends at a blank line or at the next entry"
    ]],
    ["workflow-common/REVIEW-LOOP.md", "No loop ends after a round with a `verdict unknown`", ["No loop ends while a finding with a `not applied:` line"]],
    ["workflow-commit/SKILL.md", "Then nothing may be staged", ["does not stop the commit"]],
    ["workflow-auto/SKILL.md", "1. When it stopped in the middle of a review round", ["write the record of that round"]],
    ["workflow-common/REVIEW-LOOP.md", "It reads the old form too", ["Exit 3 is no failure"]],
    ["workflow-common/PR-REVIEW-LOOP.md", "(nothing to push and no commit", ["the body keeps the record of this round"]],
    ["workflow-common/REFERENCE.md", "- **Review rounds** gives one line for each round", ["is `unknown`", "is only in **State**, never here"]],
    ["workflow-common/REVIEW-LOOP.md", "- Branch scope reads commits only.", ["Run `git fetch origin main` once at the start of each round", "before any review of the round starts"]],
    ["workflow-common/REVIEW-LOOP.md", "- The review of a Spec Kit spec or of an assessment", ['"The text of a spec or assessment review"']],
    ["workflow-common/REVIEW-LOOP.md", "Review the spec in <folder>.", [
      "Read these files directly, by their path", "a requirement with no task, or a task with no requirement", "files that contradict each other",
      "an acceptance criterion that no test can prove", "a contract change that the spec does not name", "only because the code works that way today"
    ]],
    ["workflow-common/REVIEW-LOOP.md", "Review the bug assessment in <folder>.", [
      "directly, by their path", "the cause is shown in the code", "the fix is the smallest one that removes the cause", "the named tests would fail before the fix",
      "the listed files are the ones that must change", "the Constitution Check is honest"
    ]],
    ["workflow-common/BUG-TRIAGE.md", "- **Review of the assessment:**", ["the assessment text"]],
    ["workflow-common/REFERENCE.md", "\n`/speckit-analyze` is required in the spec flow", ["until it is clean", "again after the fixes of each plan review round, before its end conditions"]],
    ["workflow-common/REFERENCE.md", "\n3. Stop and ask after 3 passes that were not clean", ["for which nothing was changed", "one more pass must be clean"]],
    ["workflow-common/REFERENCE.md", "\n2. A pass is clean when", ["no finding of an earlier pass is open"]],
    ["workflow-common/REFERENCE.md", "\n4. Write the record in the `## Plan comparison`", ["with no issue yet: in the text of that section, which goes into the ticket draft later", "`Analyze: clean after <n> passes; left: <finding>: <reason>`", "A spec with no such line has not passed"]],
    ["workflow-common/REFERENCE.md", "\nBefore a later change of a file in the spec folder", ["take the `Analyze:` line out of that section"]],
    ["workflow-common/REVIEW-LOOP.md", "\nWhen the fixes of a round changed a file", ['"The analyze passes"', "before the tests and the end conditions", "count as findings of `code-review`"]],
    ["workflow-auto/SKILL.md", "\n| `/speckit-analyze` is not clean after 3 passes", ["an open finding for which nothing was changed", "Not done"]],
    ["workflow-common/PR-REVIEW-LOOP.md", "\n4. **Check the findings**", ['do "The analyze passes" (`REFERENCE.md`) before these commands']],
    ["workflow-common/REFERENCE.md", "\n- When you need one of these", ['the new test that must fail before the fix ("Failing test first" in `BUG-TRIAGE.md`)']],
    ["workflow-common/REFERENCE.md", "\n- `/speckit-bug-fix` and `/speckit-bug-test` still write", ["change nothing else after it, with the same exception"]],
    ["workflow-common/BUG-TRIAGE.md", "- **Constitution Check:**", ["`Mode: bug triage` or `Mode: spec flow`", "back to a requirement or a contract is bug triage"]],
    ["workflow-common/BUG-TRIAGE.md", "- **Mode: spec flow.**", ["plan the ticket again in the spec flow", "With no issue yet, the ticket draft gets both changes", "The `bug` label and the branch stay", "**New ticket in the spec flow, and close this one (Recommended)**"]],
    ["workflow-common/BUG-TRIAGE.md", "- **Failing test first.**", ["see it fail for the cause", "for a later fix: for the failure or the finding in the prompt", "only then change the code", "`fix.md` gives the command and the failure"]],
    ["workflow-common/BUG-TRIAGE.md", "- **A later fix:**", ["Delete `test.md` before the code changes"]],
    ["workflow-manual/SKILL.md", "- With bug triage, run", ['"Failing test first" (`BUG-TRIAGE.md`) in its prompt']],
    ["workflow-common/PR-REVIEW-LOOP.md", "\n4. **Check the findings**", ['follow "A later fix" in `BUG-TRIAGE.md`']],
    ["workflow-auto/SKILL.md", "\n| The assessment says `Mode: spec flow`", ["Not done, unless the owner decided it already"]],
    ["workflow-manual/SKILL.md", "\n1. The docs check:", ["the whole spec folder", "In the changed text of the folder, report a number", "that another file of the folder states too, and a step to operate the mod, each with the file where it belongs"]],
    ["workflow-manual/SKILL.md", "- Make one change per ticket.", ["look for existing code first, use it, and do not copy it", "the planning text names it, with its callers and the reason", "That is no drift."]],
    ["workflow-auto/SKILL.md", "\n2. **To verify:**", ["each refactor that a change needed"]],
    ["workflow-auto/SKILL.md", "- Any other argument:", ["a text with no issue number", "a flag in or after the text, and any other word that starts with a dash"]],
    ["workflow-auto/SKILL.md", "It never changes:", ["the constitution"]],
    ["workflow-auto/SKILL.md", "- the readiness checks of Step 9", ["--match-head-commit"]],
    ["workflow-auto/SKILL.md", "- the release run with its band reading", ["its rule for publishing"]],
    ["workflow-auto/SKILL.md", "An instruction that asks for one of these", ["Not done before a branch is made, the instruction is not stored"]],
    ["workflow-auto/SKILL.md", "Write the instructions that hold for the ticket in the report", ["so that a summary does not lose them"]],
    ["workflow-auto/SKILL.md", "**The plan follows them.**", ["compare the line with the comments that hold now", "Not done, because the plan and the finished work can depend on the old instructions"]],
    ["workflow-common/REFERENCE.md", "\n4. The comparison goes in the issue body", ["Its first line names the instructions of the owner"]],
    ["workflow-manual/SKILL.md", "The one exception is a comment", ["also on a resume"]],
    ["workflow-auto/SKILL.md", "**Store them**", ["`workflow-auto: instructions`", "On a find, post nothing"]],
    ["workflow-auto/SKILL.md", "**Read them**", ["also in a backlog run and on a resume", "by the owner's login", "`workflow-auto: drop instructions`", "from another login is ignored", "does not mean that there are none"]],
    ["workflow-auto/SKILL.md", "- `new` in place of the number", ["with no text, or only spaces: stop before you do anything", "also before the report is written, check the text"]],
    ["workflow-auto/SKILL.md", "## A new task", ["All start checks of \"Input\" and \"The report\" end first", "lists both under \"To verify\""]],
    ["workflow-auto/SKILL.md", "When `workflow-ticket` fails, GitHub", ["When it gave a number, take that issue", "before a retry, look for an open issue", "this title and this body and was made after this run started", "When the search fails twice or finds more than one, stop"]],
    ["workflow-auto/SKILL.md", "**Answers that stay.**", ["A read that fails twice: Not done", "or the older question that it names"]],
    ["workflow-auto/SKILL.md", "- **The same question with the same facts:**", ["use the newest answer, list it under \"To verify\""]],
    ["workflow-auto/SKILL.md", "- **Asked again each time,**", [
      "the merge, a merge conflict, a test on `main` that would change, a head that moved", "a reviewer or a tool that is not ready",
      "counts only when no newer hold was made and the facts in the hold comment"
    ]],
    ["workflow-auto/SKILL.md", "- **A decision to stop**", ["before any work starts", "Only a newer decision of the owner that says to go on"]],
    ["workflow-auto/SKILL.md", "\n3. Comment `workflow-auto: waits for the owner`", ["`question: <the question in one sentence>`"]],
    ["workflow-common/REVIEW-LOOP.md", "- **Form:** that of", ["`Plan review round <k> (<date>): ...`", "never starts with `decision:`"]],
    ["workflow-common/REVIEW-LOOP.md", "- **Which comments count:**", ["only those of the owner of the repo", "`gh api --paginate`", "does not mean that there are none"]],
    ["workflow-common/REVIEW-LOOP.md", "- **The number** `<k>`", ["the highest one so far plus one", "when the ticket is planned again"]],
    ["workflow-common/REVIEW-LOOP.md", "- **Before each post,**", ["`SENSITIVE-TEXT.md`", "this round has no comment yet"]],
    ["workflow-common/REVIEW-LOOP.md", "- **A post that fails twice:**", ["only when every round has its comment"]],
    ["workflow-common/REVIEW-LOOP.md", "- **Before the issue exists,**", ["leave the `Plan review:` line out of the draft", "As soon as the issue exists", "Then add the line"]],
    ["workflow-common/REVIEW-LOOP.md", "- **Resume:** only the `Plan review:` line", ["Without it, one more round runs", "the `fixed:` lines of the rounds", "A `not applied:` line of the newest round is still open"]],
    ["workflow-common/REVIEW-LOOP.md", "- **Rejected findings:** from round 2", ["the `rejected:` lines of all rounds go to each reviewer"]],
    ["workflow-manual/resume.md", "\n1. Find the branch", [
      "ls-remote --heads origin",
      "The same name here and on `origin` is one branch. When more than one branch is left, stop and ask which one to resume, and change none of them.",
      "the branch of that PR is the one"
    ]],
    ["workflow-manual/resume.md", "\n2. Enter its worktree", ['do "Catch up" in `$MAIN/.claude/skills/workflow-branch/SKILL.md` before anything else']],
    ["workflow-branch/SKILL.md", "\n4. **Does the branch exist already?**", ['it has a worktree: do "Catch up" (below)', 'then do "Catch up" (below) and go to step 6']],
    ["workflow-branch/SKILL.md", "\n2. When `git -C \"$MAIN\" ls-remote", ["also when an old `origin/<branch>` is still here"]],
    ["workflow-branch/SKILL.md", "\n3. `git -C \"$MAIN\" rev-list", [
      ' --left-right --count "<branch>...origin/<branch>"`',
      "Commits that are only here stay",
      'merge --ff-only "origin/<branch>"`. When it refuses for any reason, such as changes that are not committed or a merge that is not finished, stop, show what git printed, and ask',
      "stop and ask, because the branch has diverged. Do not merge, rebase or reset it."
    ]],
    ["workflow-auto/SKILL.md", "\n| Resume stops", ["more than one branch of the ticket", "diverged from its remote branch or cannot be fast-forwarded", "| Not done |"]],
    ["workflow-manual/resume.md", "## A merged ticket", ["Make no branch for the ticket. Do points 4 to 9"]],
    ["workflow-manual/resume.md", "- **Point 5:**", ["stop and ask: that work never merged", "reported and not deleted"]],
    ["workflow-manual/resume.md", "- **Point 8:**", ["the export starts at step 1, also when an export merged already"]],
    ["workflow-manual/pr-and-merge.md", "\n3. Whatever exit code point 2 gave", [
      "For the ticket's own PR, not for an export PR, then check that the merge closed the issue",
      "wait 10 seconds and read it again", "close it with a comment that names the PR", OUTGOING,
      "only when that worked, run `gh issue close <issue> -R tmathura/claude-runway` and read the state again, whatever the command gave"
    ]],
    ["workflow-auto/SKILL.md", "\n| The issue is open and a PR of it has merged", ["With an open PR of the ticket: go on with it. With none: Not done"]],
    ["workflow-manual/resume.md", "# workflow: manual, resume", ["A worktree that is older than the rules of point 3 (below) uses the file of `$MAIN` instead"]],
    ["workflow-manual/resume.md", "\n3. ", [
      "or its `SENSITIVE-TEXT.md` has no \"Each outgoing text\"",
      "use every workflow file and script of `$MAIN` (`$MAIN/.claude/skills/workflow-*`) in place of its own, here and at each later step of the run",
      "With no open PR and a merged one, the PR merged after the check in \"Input\": do \"The state of the ticket\" there again",
      "A closed PR counts as no PR"
    ]]
  ]) {
    // The passage ends at the next heading, bold paragraph or list item, numbered step or table row.
    const passage = flat((read(path.join(SKILLS, file)).split(start)[1] ?? "").split(/\n(?:#+ |(?:- )?\*\*|\d+\. |\| )/)[0]);
    for (const part of parts) {
      assert.ok(passage.includes(part), `${file}, ${start.trim()}: missing: ${part}`);
    }
  }
});

test("workflow-manual reads the state of the ticket before it changes the issue or looks for a branch", () => {
  const input = flat(read(path.join(MANUAL, "SKILL.md")).split("\n## Input\n")[1].split("\n## ")[0]);
  const check = input.indexOf("### The state of the ticket");
  assert.ok(check >= 0);
  for (const later of ["--add-assignee @me", 'check the issue against "Tickets"', "- **A ticket id with a branch:**"]) {
    assert.ok(input.indexOf(later) > check, later);
  }
});

test("a release is created only after its tag is on the merge commit", () => {
  const publishing = flat(read(path.join(COMMON, "RELEASE.md")).split("\n## Publishing\n")[1]);
  const docs = flat(read(path.join(ROOT, "docs/development.md")).split("\n## Release\n")[1].split("\n## ")[0]);
  const push = 'push --no-follow-tags origin "<merge commit>:refs/tags/vX.Y.Z"';
  for (const [name, text] of [["RELEASE.md", publishing], ["docs/development.md", docs]]) {
    let from = 0;
    for (const step of ["the tag check", push, "do the tag check again", "gh release create vX.Y.Z --verify-tag --target <merge commit>"]) {
      from = text.indexOf(step, from);
      assert.notEqual(from, -1, `${name}: missing or in the wrong order: ${step}`);
    }
    assert.doesNotMatch(text, /push[^`]* (?:--force|-f)\b/, name);
  }
  assert.ok(publishing.includes("When the push fails, do not push again and do not publish. The release waits for the owner."));
  assert.ok(publishing.includes("follows the same points just before the command, with the push only when there is no tag"), "by hand");
  assert.ok(publishing.includes("a tag push that fails, a tag check that does not allow publishing"), "Waits");
  assert.ok(flat(read(path.join(SKILLS, "workflow-auto/SKILL.md"))).includes('the release list, the tag check, the tag push, or "After publishing"'), "workflow-auto");
});

test("each check for a release reads all releases with the tag, so that a draft hides nothing", () => {
  const files = fs.readdirSync(SKILLS, { recursive: true }).filter((file) => /^workflow-.*\.md$/.test(file));
  const texts = files.map((file) => [file, flat(read(path.join(SKILLS, file)))]);
  assert.deepEqual(texts.filter(([, text]) => /gh release view vX/.test(text)).map(([file]) => file), []);
  const command = `gh api --paginate repos/tmathura/claude-runway/releases --jq '.[] | select(.tag_name == "vX.Y.Z") | .draft'`;
  assert.equal(texts.reduce((sum, [, text]) => sum + text.split(command).length - 1, 0), 1);
  const record = flat(read(path.join(COMMON, "RELEASE-RECORD.md")));
  const setup = record.split("**Setup step 1.**")[1];
  for (const part of [
    "Read every release with this tag, drafts too, by the command in \"Before a run, read every record\" (above)",
    "No line means no release, one or more lines mean that a release exists, and a `false` line means that one is published, also next to a draft",
    "The read fails, also after it printed some lines: do not use its output, and run it once more. If it fails again, stop and report the version",
    "there is nothing to run when a line is `false`"
  ]) assert.ok(setup.includes(part), `Setup step 1: missing: ${part}`);
  assert.ok(record.includes("prints a `false` line (a published release, also next to a draft), and the tag check shows"), "finished record");
  assert.ok(record.includes("Do not use the output of a read that failed, also when it printed a `false` line: run it once more."), "finished record, a failed read");
  const start = flat(read(path.join(SKILLS, "workflow-auto/SKILL.md"))).split("## Order")[0];
  for (const part of [
    "Read every release with the tag `vX.Y.Z`, drafts too, as point 1 of \"Setup step 1\" in `RELEASE-RECORD.md` does",
    "No line means no release (the branches below). A read that fails twice: stop and report it."
  ]) assert.ok(start.includes(part), `workflow-auto: missing: ${part}`);
});

// RELEASE-RECORD.md has the rerun of a run on main.
test("the rerun of a failed CI job of a PR is written in one place", () => {
  const holders = fs.readdirSync(SKILLS, { recursive: true }).filter((name) => name.endsWith(".md") && /gh run rerun/.test(read(path.join(SKILLS, name))));
  assert.deepEqual(holders.map((name) => name.split(path.sep).join("/")).sort(), ["workflow-common/RELEASE-RECORD.md", "workflow-manual/pr-and-merge.md"]);
});

test("resume picks its step from one table, and a fresh start does not load it", () => {
  const text = read(path.join(SKILLS, "workflow-manual", "resume.md"));
  const table = text.split("\n### Where the run goes on\n")[1].split("\n## ")[0];
  const rows = table.split("\n").filter((line) => /^\| \d/.test(line));
  assert.deepEqual(rows.map((row) => Number(row.split("|")[1])), rows.map((_, index) => index + 1));
  for (const [row, part] of [
    [1, "after the merge command of its point 3"], [2, "Stop, as Step 8 says"], [3, "Stop and ask"], [4, "committed or not"], [4, "touch the mod and there is no planning folder"], [4, "`plan.md` or `tasks.md` is not"], [5, "No commit has the work"], [5, "Never `/speckit-specify` again"],
    [6, "`Analyze:`"], [7, "`Mode: spec flow`"], [7, "first the stops of \"Results\""], [8, "`## Plan comparison` or no `Plan review:`"], [8, "also the plan review when the planning files are committed"], [9, "not committed"], [10, "a part of the work is missing"],
    [11, "Step 7"], [12, "commit is not on `origin`"], [12, "Commits that are not pushed get no new review"], [13, "Step 9"]
  ]) {
    assert.ok(rows[row - 1].includes(part), `row ${row}: missing: ${part}`);
  }
  assert.ok(flat(text).includes("After the work of a row from 5 to 8, read the table again from the top. When no row fits, stop and ask"));
  assert.ok(flat(text).includes("placeholders of its template counts as not there"));
  assert.ok(flat(text).includes("When `fix.md` is there and `test.md` is not, run `/speckit-bug-test` before the next commit, push or merge"));
  assert.ok(text.indexOf('then do "Catch up"') < text.indexOf("--verify MERGE_HEAD"));
  assert.ok(!read(path.join(SKILLS, "workflow-manual", "SKILL.md")).includes("Where the run goes on"));
});

test("workflow-pr has no path that commits", () => {
  assert.doesNotMatch(read(path.join(SKILLS, "workflow-pr/SKILL.md")), /workflow-commit|git commit/);
});

test("no workflow skill calls gh pr view without a number, which also returns a closed or merged PR", () => {
  const files = fs.readdirSync(SKILLS, { recursive: true }).filter((file) => /^workflow-.*\.md$/.test(file));
  assert.deepEqual(files.filter((file) => /gh pr view -/.test(flat(read(path.join(SKILLS, file))))), []);
});
