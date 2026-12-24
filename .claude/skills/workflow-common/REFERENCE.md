# workflow: shared reference

The `workflow-*` skills read this file first. It holds the repo facts and the rules they share.
Each fact lives here once. The step skills link to it and do not repeat it.

This is a solo project. There are no team steps: no Slack, no QA handoff, no colleague review, no Flow
labels.

## Reading these files

This file holds what every step needs. The loops and the long procedures are in the files next to
it, in `.claude/skills/workflow-common/`:

| File | Holds | Read at |
| --- | --- | --- |
| `BUG-TRIAGE.md` | "Bug triage" | Before bug triage is offered or used: `workflow-manual` Steps 1, 4, 5 and 7 of a ticket that uses it |
| `REVIEW-LOOP.md` | "Local review loop", "Background calls", "Code review round" | The blind plan and the plan review; `workflow-manual` Resume and Step 7; `PR-REVIEW-LOOP.md` steps 5 and 6 |
| `PR-REVIEW-LOOP.md` | "PR review loop" | `workflow-manual` Step 8b; `EXPORT.md` step 9 |
| `RELEASE-RECORD.md` | "Tag check", "Record", "Setup step 1", "Step 4, the CI run" | The start of `workflow-auto`, before each of its tickets and after each merge; `workflow-manual` Step 9 points 7 and 9; `EXPORT.md` step 12 |
| `RELEASE.md` | "Release run", "Publishing" | `workflow-manual` Step 4 of a release ticket (the `CHANGELOG.md` entry) and Step 9 point 7; a release run that goes on from its record; a case in `RELEASE-RECORD.md` that sends you there |
| `EXPORT.md` | "History export" | `workflow-manual` Step 9 point 8; an export that starts again or goes on after a summary; `workflow-commit` and `workflow-pr` on an export branch |
| `EXPORT-RECOVERY.md` | "Resume after a summary", "A failed export", "The rare cases of the record" | Only when an export record is open after a summary or has `merged find:`, an export failed, or `$WT_ROOT/history-hold.md` exists |
| `SENSITIVE-TEXT.md` | "Sensitive text" | `workflow-commit` and `workflow-pr`, before each commit and each PR body; `EXPORT.md` step 3 |

Each reviewer has a file of its own in the folder `reviewers/`, next to this file ("Reviewers", below).
Read the file of a reviewer before you check, call, request, wait for or read that reviewer; for the
local reviewers, that is also at the start of `workflow-auto`. A checkout from before that folder has no
such files: its own `REVIEW-LOOP.md` and `PR-REVIEW-LOOP.md` still hold what they say.

Two more files hold steps of `workflow-manual`. They are next to its `SKILL.md`, in
`.claude/skills/workflow-manual/`:

- `resume.md` holds "Resume". Read it for a ticket that has a branch, before you enter its worktree.
- `pr-and-merge.md` holds "Step 8. Push and PR", "Step 8b. PR review loop" and "Step 9. Merge". Read
  it before the first of these steps that the run does; when Step 9 sends the run back to an earlier
  step ("Bring the branch up to date") and it was not read since the summary; at `EXPORT.md` step 11;
  and in `workflow-auto` for a merged ticket whose Step 9 is not finished.

A checkout from before the split has neither file, also the worktree of an older export branch: its own
`workflow-manual/SKILL.md` still holds these sections, so read them there.

- **Read a file once, at its step.** Read it again only after a summary of the conversation, a pull
  or a merge of `origin/main`, or a change of checkout (entering or leaving a worktree), and only
  when the next step needs it. Take it from the checkout you now work in. This holds for this file
  and the `SKILL.md` files too.
- **Pointers.** When the step you do points to a section in another file, read that file first.
  Follow a pointer inside a case (a release, a bug triage ticket, a failed export) only when the
  case applies. A pointer that only says where something comes from is no reason to read.
- **Each round.** A sentence that says to read a section before each round, or before a step of a
  loop, holds each time.
- **Fresh readers.** A reviewer or a subagent reads the files it needs fresh.

## Repo

| Fact | Value |
| --- | --- |
| Repo | `tmathura/claude-runway` on GitHub |
| Remote | `origin` = `https://github.com/tmathura/claude-runway.git` |
| Default branch | `main` |
| Merge style | squash: `gh pr merge --squash --delete-branch`. The repo settings and the ruleset allow no other merge method, and GitHub deletes the head branch after a merge. The squash commit is the PR title and the PR body: the repo settings are `squash_merge_commit_title=PR_TITLE` and `squash_merge_commit_message=PR_BODY`. So never pass a message to `gh pr merge` (`--body`, `--subject`), and see "PR body" for what the body must hold. |
| PR template | none; use "PR body" below |
| Branch rules | Changes to `main` go through a PR. No force-push to `main`, and no deleting it. 0 approvals needed. The online reviewers ("Reviewers", below) review each push. A PR merges only when the CI jobs `CI (ubuntu-latest)` and `CI (windows-latest)` passed, CodeQL found no error alert and no security alert of high or critical level, every review thread is resolved, and its branch has the latest `main` (ruleset "Protect main + Copilot review"). |
| CI | `.github/workflows/pull-request-ci.yml`, on each PR and on each push to `main`, so each merge commit gets its own run |
| Security | CodeQL default setup (no workflow file) scans each PR, each push to `main`, and `main` once a week. Dependabot alerts and security updates are on, and `.github/dependabot.yml` asks for npm and GitHub Actions updates once a week. Private vulnerability reporting is on (`SECURITY.md`). |
| Features | Wiki and Projects are off. Issues are on, with the bug form `.github/ISSUE_TEMPLATE/bug_report.yml`. Blank issues stay allowed, because `workflow-ticket` makes issues from its own body. |
| Labels | `bug`, `enhancement`, `documentation`, `duplicate`, `good first issue`, `help wanted`, `invalid`, `question`, `wontfix`, `accessibility`. When to use each: "Tickets" in the repo's `docs/development.md`. |

## Shell and paths

The skills must work the same on macOS, Linux and Windows.

- Run every command with the Bash tool. That is bash on macOS and Linux, and Git Bash on Windows.
- Do not use PowerShell, `cmd`, `.exe` paths, drive letters or fixed home folders. One exception:
  the script `open-band-session.mjs` calls `cmd.exe /c start` on Windows, to open the owner's test
  window for step 3 of the release run. The skills still run that script with `node`.
- Use only `git`, `gh`, `node`, `npm`, `claude`, `uv`, `specify`, POSIX `sh` builtins (such as
  `cd` and `exec`), and the standard POSIX tools that the steps use, such as `mkdir`, `mv`, `ls`,
  `sort`, `tail`, `grep`, `awk`, `sed` and `sleep`.
- Do not pass `-R` with a different repo to `gh`.
- Run commands from the root of the current checkout (main checkout or worktree,
  `git rev-parse --show-toplevel`). Paths such as `.claude/skills/...` are relative to it.
- Never put generated text (titles, focus text, bodies, findings) inside double quotes or a heredoc
  in a shell command. Backticks and `$(...)` in it would run, and a line equal to the heredoc end
  word would cut it. Write long text to a scratchpad file with the file tool and pass the file
  (`--body-file`, `git commit -F`, `-F body=@<file>`, `--prompt-file`). Put a short one-line text in
  single quotes, and write each `'` in it as `'\''`.

Tools that must be on the PATH:

| Tool | Notes |
| --- | --- |
| `git` | 2.31 or later |
| `gh` | 2.48 or later (the review poll uses `gh api --slurp`). `gh auth status` shows a login, and `gh api repos/tmathura/claude-runway --jq .permissions.push` prints `true` |
| `node` | 22.18 or later. The tests, the local reviewers and the review poll use it |
| `claude` | The mod's validation and its hooks tests |
| `specify` | only for Spec Kit |
| `uv` | Spec Kit setup, and `spec-review-page` (its build command is in the skill's Step 4) |

If `command -v <tool>` prints nothing, stop and tell the user what to install. If a tool was just
installed and is still not found, ask the user to restart Claude Code. The shell can be older than the
PATH change.

Shell variables do not carry over between Bash calls. Start each call that needs a path with these
two lines. They work from the main checkout and from any worktree:

```bash
MAIN="$(cd "$(git rev-parse --path-format=absolute --git-common-dir)/.." && pwd)"   # main checkout
WT_ROOT="$MAIN/.claude/worktrees"                                                    # worktree folder
```

## Naming

| Thing | Format | Example |
| --- | --- | --- |
| Ticket id | `#<n>`, a GitHub issue | `#12` |
| Branch | `<type>/<n>-<slug>`, lowercase. The type is `bugfix` if the issue has the `bug` label, otherwise `feature`. | `feature/12-cache-part-countdown` |
| Slug | 3 to 5 words from the issue title, kebab-case, ASCII only | `cache-part-countdown` |
| Worktree folder | `$WT_ROOT/<type>-<n>-<slug>` | `.claude/worktrees/feature-12-cache-part-countdown` |
| Planning folder | `.specify/specs/NNN-<name>/` or `.specify/bugs/NNN-<slug>/`. `NNN` is the issue number padded to 3 digits ("Folder names" in the repo's `docs/development.md`). | `.specify/specs/001-session-runway-band/` |
| Commit subject | `[#<n>] Imperative description`, 72 characters at most, no full stop at the end | `[#12] Count the cache part down` |
| Commit trailer | a blank line, then the `Co-Authored-By:` line that Claude Code gives for this session. Leave it out if there is none. Do not write a model name from memory. | |
| PR title | the commit subject format, for the whole change | `[#12] Count the cache part down` |
| Export branch | `export/<n>-history`, with the ticket's own number ("History export" in `EXPORT.md`) | `export/12-history` |
| Export worktree | `$WT_ROOT/export-<n>-history` | `.claude/worktrees/export-12-history` |
| Export commit subject and PR title | `[#<n>] Export the history of #<n>`, exactly | `[#12] Export the history of #12` |

## Worktrees

- Each ticket gets one worktree under `$WT_ROOT`, inside the main checkout. Claude Code enters a
  worktree there without asking; it always asks for a worktree outside `.claude/worktrees/`.
- The main checkout stays on `main`. Do not edit it for a ticket.
- If `.env` exists in the main checkout, copy it into each new worktree. Copy nothing else.
- Enter a worktree with `EnterWorktree`. Set `path` exactly as `git worktree list --porcelain` prints
  it after `worktree `. That form works on every OS (on Windows `C:/...`, not `/c/...`).
- If the session is in another worktree, call `ExitWorktree` with `action: "keep"` first.
- `ExitWorktree` does not remove a worktree that was entered by `path`. Remove it with
  `git worktree remove` from the main checkout.

## Commands

| Purpose | Command |
| --- | --- |
| Install | `npm ci --include=dev` (the dev dependencies that the build needs, such as `tsc`; `--include=dev` keeps them when `NODE_ENV=production` is set; CI runs `npm ci` too) |
| Build | `npm run build` (the `tsc` type check; CI runs it too) |
| Format | none configured yet |
| Test | `npm run test:short` and `npm run check-version`. The short run has the same tests as `npm test`, but prints only one mark for each test and the details of each failed test. When it does not show the cause of a failure (for a test file that cannot load, it prints only `'test failed'`), run `npm test`. A skipped test prints a dot too; `npm test` shows which tests were skipped and why. In an older worktree whose `package.json` has no `test:short`, run `npm test` in its place. CI runs `npm test` |
| Validate | `claude plugin validate plugins/runway` (skip with a note if `claude` is not on the PATH) |
| Test the hooks | `claude plugin test plugins/runway` (skip with the same note). Keep all of its output: a passing run prints about 40 lines (3 KB) |

Run them in this order, so the install comes first, each time, when `package-lock.json` exists. It
runs with no check for an existing `node_modules/`, because such a check can be wrong (a partial
install, a lockfile that a merge changed), and it takes about a second. This also covers a
worktree that `workflow-manual` Resume enters without `workflow-branch`. If the install fails, run
none of the other commands, and handle it as any failed command (`workflow-manual` Step 5).

When the repo gets tooling, add the commands here. Do not guess them in the step skills.

A step that runs these commands runs them in one `sonnet` subagent ("Subagents", below). The install of
`workflow-branch` is one command and needs none.

## Subagents

The main session keeps the verdicts, the gates, the scope decisions, the commits and the round record.
Subagents do the work in this table, so that the text it reads stays out of the main session:

| Work | Model |
| --- | --- |
| Implementation with its tests, `/speckit-bug-fix`, a round's fix to code | `opus` |
| `/speckit-analyze` | `opus` |
| The rows of "Commands" in one call, and `/speckit-bug-test` | `sonnet` |
| The first check of a round's findings, in one call | `sonnet` |
| The spec review page | `sonnet` |

Each Agent call sets `subagent_type: "general-purpose"` and the `model` of its row. Never use `haiku`, and
never a fork, because a fork ignores `model`.

**These stay in the main session:** changes to spec, doc and rule text (a ticket that changes only such
text has no implementation call); `code-review` and the docs check; the calls of the reviewers; the
history commands; the band reading; a finding that one search or one file read can check.

**The prompt** gives the path of the checkout, the task, the files to read, the answers that are known
already (such as the overwrite of `test.md` after an earlier test run), the form of the report, and these
rules:

- Do not commit, stage, push, write to GitHub, ask the owner, decide a gate or the scope, or start a
  subagent.
- When you need one of these, or a command or a test fails, stop, change nothing more, and return the
  question or the failure with the output of the failed command.
- `/speckit-bug-fix` and `/speckit-bug-test` still write their report file (`fix.md`, `test.md`) after a
  failure, because the workflow reads their result there. They change nothing else after it.
- Give the exit code and the last line of each command, and all output of the hooks test.

**One at a time.** Start no subagent while another one or a local reviewer runs. The main session changes
nothing in the checkout while a subagent runs.

**Check each report before you use it.** Run this from the root of the checkout before the call and after
it. Keep the first output, the work and the task id of the call in `<scratchpad>/subagent-before.txt`, so that
they survive a summary. Delete the file when the report has passed. An error in the output is a failed check:

```bash
git rev-parse HEAD; git branch --show-current; git write-tree   # the commit, the branch, the staged files
{ git diff; git ls-files -o --exclude-standard; git -c core.quotePath=false ls-files -o --exclude-standard | git hash-object --stdin-paths; } | git hash-object --stdin   # the other changes
```

- The first three lines must be the same. The last line must be the same too after the commands, a check of
  findings and `/speckit-analyze`. `/speckit-bug-test` changes only `test.md`. After any other work, read the
  whole diff and each new file, and check that only files of the task changed.
- Each command must have its exit code and last line.
- Compare each text that the report cites with the file.

A report that fails this check does not count: stop and ask.

**A returned question or failure** is handled by the rules of the step that made the call, as if the main
session met it there. For example, a failed test follows `workflow-manual` Step 5 with its 3 tries, in the
PR review loop too, and in an export it is a failed export. When the output does not show the cause of a
failed test, run `npm test` in a new call. When the answer lets the work go on, it goes on in a new call that
holds the answer. An answer that stops the work starts no call.

**A late report.** The call runs in the background. Keep its task id, and start a background `exec sleep 1800`
with it. Stop the timer when the call ends. When the timer of an implementation or a fix ends first, start it
again, 3 times at most. After the last timer, and for all other work after the first one, stop the subagent
with `TaskStop` and its task id. A process that it started can still run. So start only a check of findings
or `/speckit-analyze` once more. For any other work, stop and ask.

**A lost report.** After a summary, `subagent-before.txt` exists only when a report was not checked yet. With no
file, no report is lost: run again only the checks that the step still needs. With a file, find the subagent
by its task id. While it runs, wait for it with a new timer. When it was stopped, or you cannot tell, it is a
late report: do what the last three sentences above say. When it ended by itself:

- Do the state check with the file. When it fails, stop and ask.
- The result does not count without its report, so run the check again: the commands, `/speckit-bug-test`,
  the findings, `/speckit-analyze`, or the page from step 1 of "To build the page".
- An implementation goes on from its diff in a new call. When `fix.md` exists, never run `/speckit-bug-fix`
  again: read `fix.md` and the diff, and handle the status by "Bug triage". A status that you cannot read is
  no `applied`.

## Spec Kit

- Use Spec Kit only if `$MAIN/.specify/` exists and `command -v specify` finds the CLI.
- The order is `/speckit-specify`, then `/speckit-clarify` if the spec has open questions, then
  `/speckit-plan`, `/speckit-tasks` and `/speckit-analyze`. `/speckit-analyze` runs in an `opus`
  subagent ("Subagents").
- Specs go in `.specify/specs/NNN-<name>/` (see "Naming"). `.specify/feature.json` points to the current spec. It is per
  checkout and gitignored.
- Spec Kit does not create branches. `workflow-branch` does.
- `/speckit-specify`, `/speckit-plan` and `/speckit-tasks` rewrite their files and lose earlier
  decisions. Make corrections by hand, then run `/speckit-analyze` again.
- Setup and upgrade steps are in the repo: `docs/development.md`, or the README until that file exists.

### Planning mode

The repo's `docs/development.md` ("Ticket workflow", step 1) holds the rule. "Touches the mod" is
the file test in "Is this ticket a release?" below.

| The change | Mode |
| --- | --- |
| Touches the mod and fixes a defect | Spec Kit bug triage |
| Touches the mod, anything else (behaviour, refactor, the text the band shows) | Spec Kit spec flow |
| Does not touch the mod (docs outside it, tests only, tooling, CI, Spec Kit, the workflow) | Claude plan mode |

- Decide from the issue text and the files the plan will change. If unclear, ask.
- A mod change never uses plan mode. For it, the planning-mode question chooses only between
  bug triage and the spec flow.
- Give the issue its type label ("Tickets" in the repo's `docs/development.md`) before the branch is made.
- **Folder line:** the issue body ends with `Spec: .specify/specs/NNN-<name>/` or
  `Bug notes: .specify/bugs/NNN-<slug>/`. When you plan in Step 1, `workflow-ticket` adds it.
  When you plan in the worktree for an issue that already exists, add it yourself: append it to the
  body from `gh issue view <n> -R tmathura/claude-runway --json body --jq .body` in a scratchpad
  file, then `gh issue edit <n> -R tmathura/claude-runway --body-file <file>`.
- On resume, mod work with no `.specify/bugs/NNN-<slug>/` or `.specify/specs/NNN-<name>/` in the branch: stop
  and ask. A plan-mode ticket that grows into mod files: stop and ask.
- **Spec flow:** pass the folder: `/speckit-specify SPECIFY_FEATURE_DIRECTORY=.specify/specs/NNN-<name>
  <description>` when the issue exists, or `.specify/specs/<name>` in Step 1, before the issue exists
  (`workflow-ticket` adds the number). In Step 1, first check that no untracked
  `$MAIN/.specify/specs/<name>/` exists. Then run
  `/speckit-clarify` if needed, `/speckit-plan`, `/speckit-tasks` and `/speckit-analyze`. The plan
  for the review loop is `spec.md`, `plan.md` and `tasks.md`. In a worktree, check that
  `.specify/feature.json` exists after specify.

## Commit and push rules

- Starting `workflow-manual` counts as permission for every commit, push and PR it makes. It does
  **not** give permission to merge into `main`. Merge only after the user answers the Step 9 question.
  It does not give permission to publish a release either. Publish only after the user answers the
  Step 9 release question. The one exception: starting `workflow-auto` without `--ask-merge` gives
  permission to merge each PR that Step 9 finds ready, and to publish each release whose release
  run allows publishing.
- The permission for a ticket covers its export PR too ("History export" in `EXPORT.md`): its
  commit, push and PR, and its merge once the owner answered **Merge now** for the ticket's own PR
  (or `workflow-auto` runs without `--ask-merge`). There is no second merge question.
- Never commit or push on `main`.
- Never `git add .` or `git add -A`. Stage files by name, or use `git add -u`.
- If a hook fails, fix the cause and make a new commit. Never use `--no-verify`. Never `--amend` after
  a failed commit.
- Never force-push unless the user asks. Commits are never amended, so plain pushes work. One
  use of a force option is allowed, because it cannot overwrite anything: the first push of an
  export branch, which creates the branch only when the remote has none ("History export" in
  `EXPORT.md`).

## Questions to the user

- Use `AskUserQuestion` with 2 to 4 options. Put the recommended option first and add
  `(Recommended)`.
- Step skills act as soon as they are invoked. Do not add "proceed?" questions inside them.
- If a step skill fails, show the error and ask: **Retry (Recommended)** / **Skip** / **Abort**.

## Reviewers

This is the only list of the reviewers. Each one has one row here and one file in
`.claude/skills/workflow-common/reviewers/`. The other workflow files say "each local reviewer" or "each
online reviewer". `code-review` and the docs check are steps of the code review round
("Code review round" in `REVIEW-LOOP.md`), not reviewers of this list.

**Local reviewers** run on this machine. Each one writes a blind plan, and reviews the plan and the code
("Local review loop" in `REVIEW-LOOP.md`).

| Reviewer | Record name | File | When it is missing, `workflow-auto` |
| --- | --- | --- | --- |
| Codex | `Codex` | `reviewers/codex.md` | Stops before any branch is made when it is not ready at the start. When it becomes not ready later, the ticket is Not done |
| Copilot CLI | `Copilot CLI` | `reviewers/copilot-cli.md` | Stops before any branch is made when it is not ready at the start. When it becomes not ready later, the ticket is Not done |

**Online reviewers** review the PR on GitHub ("PR review loop" in `PR-REVIEW-LOOP.md`). The
constitution calls them bot reviewers.

| Reviewer | Record name | File | When it is missing, `workflow-auto` |
| --- | --- | --- | --- |
| Copilot on GitHub | `Copilot (GitHub)` | `reviewers/copilot-github.md` | Goes on when the request was dropped twice, and the PR says so. After 3 timeouts in a row, the ticket is Not done and the run stops early |
| CodeRabbit | `CodeRabbit` | `reviewers/coderabbit.md` | Waits for a rate limit, as the file says. After 3 timeouts in a row, the ticket is Not done and the run stops early |

Each record uses the record name: a `rejected:` or `not applied:` entry, the plan comparison and the PR
body. Older records say only `Copilot`; they stay as they are.

**Sections of a file,** in this order:

- Local: Readiness check and fix; Calls; Background call; Wait and recover; Verdict words; Skip records; Outside this file.
- Online: Request; Wait and retry; Skip records; Read its review; Nothing left; Outside this file.

"Outside this file" names each script, test and doc, other than this list, that names the reviewer. It
leaves out `docs/history/` and the planning folders of merged tickets: they are records of the past, and
they stay as they are.

**Add a reviewer:**

1. Add its row to one of the tables, and its file with the sections above.
2. An online reviewer also gets an entry in `poll-reviews.mjs`, with its tests.
3. Add its record name, and the words that find its name, to `tests/reviewers.test.mjs`.
4. Write "Outside this file" last, from a search of the repo for its name.

**Remove a reviewer:**

1. Change or remove each place that its "Outside this file" names, except the ones that it says stay.
2. Delete its row and its file.
3. Add an item to "Removed reviewers", as `- <record name>: <the texts of its skip records>`, so that old
   records can still be read. The first item takes the place of "none."

**Removed reviewers:** none.

## Checking review findings

A finding from a reviewer is a claim, not a fact. Check each one against the code.

The first check runs in one `sonnet` subagent for all findings of the round ("Subagents"), without the ones
that one search or one file read can check. For each finding it returns the evidence, as `path:line` with
the quoted text, and a suggestion. The main session compares the quotes and gives the mark.

Also check it against the behaviour before the ticket, that is, what `main` does without this
branch. Reject a finding that would change that behaviour, unless the issue asks for the change. If
that behaviour is a real problem, say so in the reason, so that it can get its own ticket. A finding
on what the issue asks for, or one that says this branch broke that behaviour, is checked as usual.

Mark each finding:

- **confirmed**: it is true, and the rule above does not reject it. Apply it without asking (one
  exception: "A test that is on `main`" in "No requirement or contract change" in `REVIEW-LOOP.md`).
- **rejected**: it is not true, or the rule above rejects it. Write the reason in one line.
- **unclear**: you cannot tell. Ask: **Apply the confirmed findings, skip the unclear (Recommended)** /
  **Choose which** / **Stop the loop**.

Print the marks as a short list.

A rejected finding that comes back in a later round with the same point (by its meaning, not its
words) and the same evidence is rejected again with the earlier reason, with no new check. One with
new evidence is checked again: the text it points at changed, it names a new case, or the issue now
asks for the change. If you cannot tell, check it again.

**A requirement or a contract.** A finding changes one of these when its fix changes a requirement,
an acceptance criterion, a decision, the scope, or a published contract. A contract is a setting or
an option, the state types in `plugins/runway/types/index.d.ts`, a file format, or what the band
shows. A finding that shows that the code breaks one of these counts too. A fix that only adds a
test or corrects wording does not count.

**A finding that is not applied.** In the reviews that end condition 3 covers ("No requirement or
contract change" in `REVIEW-LOOP.md`), a confirmed or unclear finding that is skipped gets the line
`not applied: <reviewer>: <finding>: <reason>` in the record of the round, with a blank line after
it. In a plan review, the record is the `## Plan comparison` section. In the PR review loop, the line
goes in the **State** section of the PR body at once. The finding is still open. Each later round,
also after a resume, first reads the lines in the newest record, checks each finding again, and
repeats its line until it is fixed or rejected with a reason. Then take the line out of the issue
or the PR body, and write there in the same edit what happened: the fix or the rejection.

**Spec review page.** Do this page step just before each push of the ticket branch, after the last
other commit. Two places run it, both before `workflow-pr`: the start of `workflow-manual` Step 8, and
step 7 of the PR review loop. A commit or a review round alone does not build the page.

`<folder>` is the ticket's own planning folder, the one in the issue's `Spec:` or `Bug notes:` line (a
spec folder `.specify/specs/NNN-<name>` or a bug folder `.specify/bugs/NNN-<slug>`), without the `/` at
its end. Do nothing when the issue has no such line, on an export branch, and for the folder of a merged
ticket, which is history. Otherwise, first put every change of the folder's Markdown in a commit, so that
the page's snapshot is that commit, not `-wip`. Then take the first case that fits:

- **A page that was written by hand:** leave it alone. Look at each copy that exists: the file, its
  staged copy (`git show ':<folder>/review.html'`) and its copy in `HEAD`. The page was written by hand
  when one of them has no marker of the skill (Step 1 of `spec-review-page`).
- **No `review.html`,** or one with a change that is not committed (a page step that was cut off):
  build it.
- **A current page:** do nothing. The page is current when this command ends with exit 0. It compares
  the folder's Markdown with the snapshot that the page records:

  ```bash
  git diff --quiet "$(sed -n 's/.*name="spec-review-snapshot" content="\([^"]*\)".*/\1/p' '<folder>/review.html' | head -1)" HEAD -- ':(top,icase)<folder>/*.md'
  ```

- **Any other page:** build it again. The command ended with exit 1 (the Markdown changed), or with
  another code (a `-wip` or unknown snapshot).

To build the page:

1. Run the link check of `spec-review-page` Step 1 on the folder first. If it prints anything, stop and
   report, because a restore or a delete could change a file outside the checkout. Then put
   the last pushed page in the folder. The skill takes it as the previous page, so "What moved" shows
   what changed since the page that a reader of the PR saw. Run `git fetch origin`, then
   `git ls-tree --name-only "origin/<branch>" -- '<folder>/review.html'`:
   - It prints the page: `git restore --source="origin/<branch>" --worktree -- '<folder>/review.html'`.
   - It prints nothing, or `origin/<branch>` does not exist yet: `rm -f -- '<folder>/review.html'`. The
     new page then has no "What moved" section.

   If the fetch, the restore or the delete fails, stop and report. Do not use
   `git show origin/<branch>:<path>` here: Git Bash on Windows rewrites that argument.
2. Delete an old content file: `rm -f -- "<scratchpad>/content.html"`. Then note the state ("Check each
   report before you use it" in "Subagents") and `git hash-object -- '<folder>/review.html'`, when the file
   exists. Run `spec-review-page` on the folder in a `sonnet` subagent: pass the folder and the full path
   of the content file, and ask for the exit code of the build and the line that has `missing anchors:`.
   The build passes only when the exit code is 0, that line ends with `missing anchors: 0`, `review.html` is new or its hash
   changed, no other file changed, and `git diff --staged --quiet` ends with exit 0. For a new try, start
   again at step 1. A build that fails is a step skill that fails ("Questions to the user"), but ask only **Retry
   (Recommended)** / **Abort**: a skipped build would push a stale page, and the constitution
   asks for a page that matches the Markdown at each push.
3. The main session commits the page on its own: `workflow-commit` with the description `Refresh the spec review page`
   and the file list `<folder>/review.html`. This rule is the request to commit that
   `spec-review-page` Step 5 waits for.

The page commit gets no review round, and it does not open an ended loop again.

## Blind plan

Before Claude's plan is shown, each local reviewer writes its own plan from the task alone. The
reviewers do not see Claude's plan, so they can find a simpler approach or a different root cause. Run
it once per ticket, in every planning mode.

1. Write `<scratchpad>/blind-plan-<n>.md` with the file tool. In Step 1, before the issue exists,
   use a short kebab-case name for the task in place of `<n>`. Put in it this request, then the
   issue title and body from `gh issue view <n>` (in Step 1: the task description), without the
   folder line:

   > Plan the change that the text below asks for, in the repo in the current directory. Read the
   > code and docs you need, but do not change any file. Give a short plan, as a list: the root cause
   > (only for a bug); the files to change, and what changes in each; the approach, and any simpler
   > option you see; the tests or checks that prove it.

   Put nothing from Claude's plan or reasoning in it. When the task uses files outside the repo,
   paste their text into the prompt file, because the reviewers' sandbox reads only the repo. Do
   the same in a plan review prompt file. An issue that already has a `## Plan comparison` was
   planned before: do not run the blind plan again.
2. Start each ready local reviewer with the blind plan call of its file ("Reviewers"), as a background
   call ("Background calls" in `REVIEW-LOOP.md`), then plan while they run. The call is read-only and
   cannot see this session. Until every call has ended, write nothing
   in the checkout that shows Claude's plan: in the Spec Kit modes, read the code, and start the
   skill that writes the planning folder only after the calls end. A plan-mode plan lives outside
   the checkout. The readiness check is in each reviewer's file: plan with the ready ones,
   or skip this step when none is ready. A blind-plan call that fails twice only leaves out that reviewer's plan; a stopped call is handled as
   "Background calls" in `REVIEW-LOOP.md` says. Say in the comparison which plan is missing and why.
3. When the plans are done, write a short comparison: where they agree, where they differ and why,
   and what Claude took from them. Claude's plan with those changes (the merged plan) is the plan
   for the review loop. A difference that needs the owner's decision is asked like an unclear
   finding ("Checking review findings").
4. The comparison goes in the issue body as a `## Plan comparison` section. In Step 1 it is part of
   the ticket draft, and `workflow-ticket` puts the folder line after it. For an issue that exists,
   edit the body as for the folder line ("Planning mode"), but put the section above the folder
   line, so the folder line stays last. There it survives a resume, and `workflow-pr` copies it into
   the PR body.
5. When the plan review loop ends, first add to that section each decision that the review added or
   changed. Then add the record of the review as its last line:
   `Plan review: <n> rounds, <reviewer> <verdict>, ...; exit: <reason>`. The verdict is the last one
   of each reviewer, or `not available`. The reason is the end condition that ended the loop ("Local
   review loop" in `REVIEW-LOOP.md`), `the owner rejected the open findings`, or
   `no reviewer was ready`. A plan review that has not ended, also one that the owner stopped, has
   no such line, and a resume goes on with it. When the ticket is planned again, take the old line
   out first.

## Release

### Is this ticket a release?

Decide in Step 4, from the files the ticket changes:

| The PR changes | Release? |
| --- | --- |
| Anything under `plugins/runway/`, or `.claude-plugin/marketplace.json` | Yes. Claude Code updates an installed mod by its version, so a shipped change with no new version can stay unseen by users. |
| Only files outside those: `docs/`, `tests/`, `.github/`, `.specify/`, `.claude/`, `scripts/`, `package.json`, `package-lock.json`, `tsconfig.json`, `README.md`, `CLAUDE.md`, `NOTICE`, `.gitignore`, `.gitattributes` | No. These are not part of the installed mod. |

For a release, pick the level by what users see (SemVer, as the constitution says):

| Level | When |
| --- | --- |
| Patch `X.Y.Z+1` | A fix, or a change users do not notice in the band |
| Minor `X.Y+1.0` | A new part, option or behaviour that breaks nothing |
| Major `X+1.0.0` | A part or an option removed or changed in a way that breaks use |

Then, in the same PR: run `npm run bump-version -- X.Y.Z`, add the `CHANGELOG.md` entry
("Publishing" in `RELEASE.md`), and say the level and the reason in the PR body. The version files
and the `CHANGELOG.md` entry do not count toward the 3-file limit. Each user-facing ticket is its
own release; do not batch.

## PR body

```markdown
## Problem
What was wrong, with evidence (error text, issue link, failing case).

## Change
What changed and why. Name any change to a contract, schema, CLI flag or infrastructure.

## Testing
What was checked, how and by whom: the commands that ran locally with their results, what CI
covers, what the owner tried. Then "Not checked:" with each thing that was not. Say so if nothing
could run.

## Plan comparison
The issue's `## Plan comparison` section, copied.

## Review rounds
Review round (`code-review`, <the record name of each local reviewer>): <n> rounds, last result <result per reviewer>. Rejected findings: <reviewer: finding: reason>.
PR review: <n> rounds, <state> (per reviewer). Rejected findings: <reviewer: finding: reason>.

## State
Where the work stands, and what is left open: a finding left for its own ticket, a known limit,
the next useful step. "Nothing is left open." if that is so.

Closes #<n>
```

The squash commit on `main` is this body ("Merge style" in "Repo"), and the history entry of the
ticket points to its sections ("History export" in `EXPORT.md`). So the body is the one record of
the ticket:

- Keep the headings as they are above. The history export finds a section by its heading.
- Keep facts apart from what is only expected. "The build passed" is not "the owner tried it",
  and "CI covers it" is not "it ran". A check that did not run goes under "Not checked:".
- **Review rounds** holds each rejected finding of both loops, with its reviewer and its reason.
  After the merge the branch commits are gone, so a finding that is only in a commit message is
  lost. The findings have three sources, and a rewrite of the body reads all three and drops
  none: `collect-rejected.mjs` (the round commits of `workflow-manual` Step 7), the bodies of the
  PR review loop commits on the branch (`git log origin/main..HEAD`), and the present PR body
  (a PR review round that only rejects makes no commit, so only the body holds its findings).
- Leave out **Plan comparison** when the issue has none (a ticket planned before the blind plan
  existed).
- Leave out **Review rounds** until there is something to report.
- Do not add a "Generated with Claude Code" footer.
- Each push to an open PR rewrites the body so it describes the branch as it is now. Never add a
  change log to it.
- **Check for sensitive text** before each `gh pr create` and each `gh pr edit` of a body, also
  the direct edits in "PR review loop" in `PR-REVIEW-LOOP.md`, because the text becomes a commit
  that cannot be removed without rewriting `main`. Do both checks on the body file ("Sensitive text"
  in `SENSITIVE-TEXT.md`). A find stops the create or edit: replace the value with
  `[removed: <kind>]`, check again, and tell the owner the kind and the place, never the value.
