import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { run } from "./helpers.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const flat = (text) => text.replace(/\s+/g, " ");
const settings = JSON.parse(read(".claude/settings.json"));
const START = "cat <<'EOF'\n";
const END = "\nEOF";

function compactHook() {
  const groups = settings.hooks.SessionStart.filter((group) => group.matcher === "compact");
  assert.equal(groups.length, 1);
  assert.equal(groups[0].hooks.length, 1);
  return groups[0].hooks[0];
}

const hookText = () => compactHook().command.slice(START.length, -END.length);

test("the shared settings set the 400k compaction window", () => {
  assert.equal(settings.env.CLAUDE_CODE_AUTO_COMPACT_WINDOW, "400000");
});

test("the after-compaction hook is one inline heredoc that nothing cuts short", () => {
  const hook = compactHook();
  assert.equal(hook.type, "command");
  assert.ok(hook.command.startsWith(START));
  assert.ok(hook.command.endsWith(END));
  assert.ok(!hook.command.includes("\r"));
  // A body line equal to the end word would end the heredoc, and the shell would run the rest.
  assert.ok(!hookText().split("\n").includes("EOF"));
  // Claude Code gives a session only a short preview of a longer hook output.
  assert.ok(hookText().length < 10_000);
});

test("the after-compaction hook has its five points", () => {
  const points = hookText().split("\n").filter((line) => /^\d\. /.test(line));
  assert.equal(points.length, 5);
  for (const [index, parts] of [
    ["no workflow-* skill, do nothing"],
    [
      "workflow-common/REFERENCE.md",
      'each file that its "Reading these files" gives for the step you are on',
      "the skill whose step you are on",
      "each workflow skill that called it",
      "Under workflow-auto, always read .claude/skills/workflow-auto/SKILL.md and .claude/skills/workflow-manual/SKILL.md.",
      "When the step uses a reviewer, also read its file in .claude/skills/workflow-common/reviewers/",
      "an older worktree with no such folder has these texts in its REVIEW-LOOP.md and PR-REVIEW-LOOP.md",
      "with no REVIEW-LOOP.md next to REFERENCE.md, that REFERENCE.md still holds every section",
      "resume.md for Resume, and pr-and-merge.md for Steps 8, 8b and 9",
      'also while a review loop, a release run, an export or a return to an earlier step (such as "Bring the branch up to date") runs inside one of them',
      "In an older worktree with no such file, its SKILL.md still holds that section"
    ],
    ["<scratchpad>/workflow-auto-report.md", "<scratchpad>/export-<n>.md", "An open record goes on by", "Step 9 point 8 of workflow-manual, in the file that point 2 gives for Step 9"],
    ["spec.md and tasks.md, or assessment.md and fix.md", '"Spec:" or "Bug notes:"'],
    ["\"Wait and recover\" in the file of a local reviewer: read its job, do not start the review again", "only when it ran after this compaction, or when the summary quotes its output", "counts only by the exit code and the output in its report", "the release run record is the proof"]
  ].entries()) {
    for (const part of parts) {
      assert.ok(points[index].includes(part), `point ${index + 1}: missing: ${part}`);
    }
  }
});

test("each file and section that the after-compaction hook names exists", () => {
  const text = hookText();
  const files = text.match(/\.claude\/[\w./-]+\.md/g);
  assert.equal(new Set(files).size, 3);
  for (const file of files) {
    assert.ok(fs.existsSync(path.join(ROOT, file)), `missing file: ${file}`);
  }
  for (const [file, labels] of [
    [
      ".claude/skills/workflow-common/REFERENCE.md",
      ["## Reading these files", "## Reviewers", "### Planning mode"]
    ],
    [
      ".claude/skills/workflow-common/REVIEW-LOOP.md",
      ["### Background calls", "### No requirement or contract change", "**Resume.**"]
    ],
    [".claude/skills/workflow-common/EXPORT-RECOVERY.md", ["**Resume after a summary.**"]],
    [".claude/skills/workflow-common/RELEASE-RECORD.md", ["**Record.**"]],
    [".claude/skills/workflow-auto/SKILL.md", ["**After a summary, the history export.**"]],
    [".claude/skills/workflow-manual/resume.md", ["## Resume"]],
    [".claude/skills/workflow-manual/pr-and-merge.md", ["## Step 9.", "**Bring the branch up to date.**", "8. Do the history export"]]
  ]) {
    for (const label of labels) {
      assert.ok(read(file).includes(`\n${label}`), `${file}: missing: ${label}`);
      const name = label.match(/^(?:#+ |\*\*)(.*?)\.?(?:\*\*)?$/)?.[1];
      assert.ok(!name || text.includes(name), `the hook does not name: ${name}`);
    }
    assert.ok(text.includes(path.basename(file)), `the hook does not name: ${file}`);
  }
});

// Git Bash on Windows has sh too. A machine without it still runs the other tests; CI must run this one.
const noShell = run("sh", ["-c", "exit 0"]).error?.code === "ENOENT" && !process.env.CI;

test("the after-compaction hook prints its text from the root and from a subfolder", { skip: noShell && "no sh" }, () => {
  for (const cwd of [ROOT, path.join(ROOT, "docs", "decisions")]) {
    const result = run("sh", ["-c", compactHook().command], { cwd, timeout: 10_000 });
    assert.equal(result.error, undefined);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, `${hookText()}\n`);
  }
});

test("a new run of the bug test never meets an old test.md", () => {
  const text = flat(read(".claude/skills/workflow-common/BUG-TRIAGE.md"));
  assert.ok(text.includes("Before each new run of test, delete a `test.md` that is still there."));
  assert.ok(!read(".claude/skills/workflow-auto/SKILL.md").includes("asks to overwrite"));
});

// How Claude Code reads a command rule: `*` is any text, a ` *` at the end also matches nothing when it is the only `*`,
// and each part of a command with `&&` is checked alone.
const refused = (command, tool = "Bash") =>
  command.split(" && ").some((part) =>
    settings.permissions.deny
      .filter((rule) => rule.startsWith(`${tool}(`))
      .some((rule) => {
        const text = rule.slice(tool.length + 1, -1).replace(/[.+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp(`^${text.replace(/^([^*]*) \*$/, "$1( .*)?").replace(/(?<!\.)\*/g, ".*")}$`).test(part);
      })
  );

test("the shared settings refuse a force-push, a push to main, a hard reset and a recursive delete", () => {
  for (const command of [
    "git push --force", "git push -f origin x", "git push origin x --force", "git push --force-with-lease origin x", "git push origin +x",
    "git push --mirror", "git push --mirror origin", "git push origin --mirror", "git -C . push --mirror origin", "git -C . push origin --mirror",
    "git -C . push --force origin x", "git push origin main", "git push origin HEAD:main", "git push origin HEAD:refs/heads/main",
    "git -C . push origin main", "git push -u origin main --no-follow-tags", "echo x && git push origin main",
    "git reset --hard", "git reset --hard HEAD", "git reset -q --hard", "git -C . reset --hard", "git -C . reset --hard HEAD", "git -C . push --force",
    "rm -r x", "rm -R x", "rm -rf x", "rm -fr x", "rm --recursive x", "rm x -rf", "echo x && rm -rf x"
  ]) {
    assert.ok(refused(command), `not refused: ${command}`);
    if (!command.includes("rm ")) assert.ok(refused(command, "PowerShell"), `not refused in PowerShell: ${command}`);
  }
  for (const command of ["Remove-Item -Recurse x", "Remove-Item x -Recurse", "Remove-Item x -Recurse -Force"]) {
    assert.ok(refused(command, "PowerShell"), `not refused in PowerShell: ${command}`);
  }
});

test("the shared settings leave each command that the workflow needs", () => {
  for (const command of [
    "git push -u origin HEAD", "git push --force-with-lease=refs/heads/export/1-history: -u origin HEAD", "git push origin feature/2-fix-main",
    "git push origin --delete export/1-history", "git worktree remove --force x", "git -C . worktree remove --force x && git -C . branch -D x",
    "git checkout --theirs -- x", "git rm -qf --cached --ignore-unmatch -- x", "git restore --staged --worktree -- x", "rm -f -- x",
    "git push --no-follow-tags origin abc:refs/tags/v1.0.0", "git pull --ff-only origin main", "git merge --no-commit --no-ff origin/main",
    "git log --grep \"push to main again\"", "git commit -m \"Refuse a push to main in the settings\"", "git clean -fdx -- x", "git rm -rf -- x"
  ]) {
    assert.ok(!refused(command), `refused: ${command}`);
  }
});

test("the shared settings refuse an edit of a managed file only, and allow only read-only calls", () => {
  // An Edit rule also holds for the Write tool. The `**/` covers a worktree below the main checkout.
  assert.deepEqual(settings.permissions.deny.filter((rule) => !/^(Bash|PowerShell)\(/.test(rule)), [
    "Edit(**/.specify/templates/**)", "Edit(**/.specify/scripts/**)", "Edit(**/.specify/extensions/**)", "Edit(**/.claude/skills/speckit-*/**)"
  ]);
  assert.deepEqual(settings.permissions.allow, [
    "pr view", "pr list", "pr checks", "pr diff", "issue view", "issue list", "run view", "run list", "release view", "release list"
  ].map((call) => `Bash(gh ${call} *)`));
  assert.ok(flat(read(".claude/skills/workflow-auto/SKILL.md")).includes("Never edit `.claude/settings.json`, except in a ticket whose issue asks for it"));
});

test("CLAUDE.md says when a check of a subagent counts", () => {
  assert.ok(flat(read("CLAUDE.md")).includes("A check that a subagent ran counts only by the exit code and the output in its report."));
});

test("CLAUDE.md tells a session on a ticket branch to read the planning folder", () => {
  const section = flat(read("CLAUDE.md").split("\n## Session start\n")[1].split("\n## ")[0]);
  for (const part of ["`spec.md` and `tasks.md`", "`assessment.md` and `fix.md`", "The code is the truth"]) {
    assert.ok(section.includes(part), `missing: ${part}`);
  }
});

test("git keeps a feature.json inside a spec folder or a bug folder, and only there", () => {
  const rule = (file) => run("git", ["check-ignore", "-v", "--no-index", file], { cwd: ROOT }).stdout.split("\t")[0].replace(/:\d+:/, " ");
  for (const folder of [".specify/specs", ".specify/bugs"]) {
    assert.equal(rule(`${folder}/x/feature.json`), `${folder}/.gitignore !*/**/feature.json`);
    assert.equal(rule(`${folder}/x/sub/feature.json`), `${folder}/.gitignore !*/**/feature.json`);
    assert.equal(rule(`${folder}/feature.json`), ".specify/.gitignore feature.json");
  }
  assert.equal(rule(".specify/feature.json"), ".specify/.gitignore feature.json");
});
