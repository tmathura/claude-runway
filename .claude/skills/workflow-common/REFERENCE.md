# workflow: shared reference

The `workflow-*` skills read this file first. It holds the repo facts and the rules they share.

## Reading these files

The loops and the long procedures are in the files next to
it, in `.claude/skills/workflow-common/`:

| File | Holds | Read at |
| --- | --- | --- |
| `BUG-TRIAGE.md` | "Bug triage" | Before bug triage is offered or used: `workflow-manual` Steps 1, 4, 5, 7 and 8b of a ticket that uses it |
| `REVIEW-LOOP.md` | "Local review loop", "Background calls", "Code review round" | The blind plan and the plan review; `workflow-manual` Resume and Step 7; `PR-REVIEW-LOOP.md` steps 5 and 6 |
| `PR-REVIEW-LOOP.md` | "PR review loop" | `workflow-manual` Step 8b; `EXPORT.md` step 9 |
| `RELEASE-RECORD.md` | "Tag check", "Record", "Setup step 1", "Step 4, the CI run" | The start of `workflow-auto`, before each of its tickets and after each merge; `workflow-manual` Step 9 points 7 and 9; `EXPORT.md` step 12 |
| `RELEASE.md` | "Release run", "Publishing" | `workflow-manual` Step 4 of a release ticket (the `CHANGELOG.md` entry) and Step 9 point 7; a release run that goes on from its record; a case in `RELEASE-RECORD.md` that sends you there |
| `EXPORT.md` | "History export" | `workflow-manual` Step 9 point 8; an export that starts again or goes on after a summary; `workflow-commit` and `workflow-pr` on an export branch |
| `EXPORT-RECOVERY.md` | "Resume after a summary", "A failed export", "The rare cases of the record", "The order in workflow-auto" | Only when an export record is open after a summary or has `merged find:`, an export failed, `$WT_ROOT/history-hold.md` exists, or "After a summary, the history export" in `workflow-auto` sends you there |
| `RECOVERY.md` | "A lost report", "A failed page build" | Only when the case comes up: "Subagents" and "Spec review page", below |
| `SENSITIVE-TEXT.md` | "Sensitive text", "Each outgoing text", "The hold file", "Push protection", "The prompt of a reviewer" | The start of `workflow-manual`; before each commit, each push, and each text that goes to GitHub; `EXPORT.md` step 3 |

Each reviewer has a file in the folder `reviewers/`, next to this file ("Reviewers", below). Read it
before you use that reviewer, and for the local ones also at the start of `workflow-auto`.

Two more files hold steps of `workflow-manual`. They are next to its `SKILL.md`, in
`.claude/skills/workflow-manual/`:

- `resume.md` holds "Resume" and "A merged ticket". Read it for a ticket that has a branch, before you enter
  its worktree, and for a ticket whose PR has merged.
- `pr-and-merge.md` holds "Step 8. Push and PR", "Step 8b. PR review loop" and "Step 9. Merge". Read
  it before the first of these steps that the run does; when Step 9 sends the run back to an earlier
  step and it was not read since the summary; at `EXPORT.md` step 11; and in `workflow-auto` for a
  merged ticket whose Step 9 is not finished.

A checkout from before the split has neither file, also the worktree of an older export branch: its own
`workflow-manual/SKILL.md` still holds these sections.

- **Read a file once, at its step.** Read it again only after a summary of the conversation, a pull
  or a merge of `origin/main`, or a change of checkout (entering or leaving a worktree), and only
  when the next step needs it. Take it from the checkout you now work in. This holds for this file
  and the `SKILL.md` files too.
- **Pointers.** When the step you do points to a section in another file, read that file first.
  Follow a pointer inside a case (a release, a bug triage ticket, a failed export) only when the
  case applies.
- **Each round.** A sentence that says to read a section before each round, or before a step of a
  loop, holds each time.

## Repo

| Fact | Value |
| --- | --- |
| Repo | `tmathura/claude-runway` on GitHub |
| Remote | `origin` = `https://github.com/tmathura/claude-runway.git` |
| Default branch | `main` |
| Merge style | squash: `gh pr merge --squash --delete-branch`. The repo settings and the ruleset allow no other method, and GitHub deletes the head branch after a merge. The squash commit is the PR title and the PR body (`squash_merge_commit_title=PR_TITLE`, `squash_merge_commit_message=PR_BODY`). So never pass a message to `gh pr merge` (`--body`, `--subject`), and see "PR body" for what the body must hold. |
| Branch rules | Changes to `main` go through a PR. No force-push to `main`, and no deleting it. 0 approvals needed. A PR merges only when the CI jobs `CI (ubuntu-latest)` and `CI (windows-latest)` passed, CodeQL found no error alert and no security alert of high or critical level, every review thread is resolved, and its branch has the latest `main` (ruleset "Protect main + Copilot review"). |
| CI | `.github/workflows/pull-request-ci.yml`, on each PR and on each push to `main` |
| Labels | `bug`, `enhancement`, `documentation`, `duplicate`, `good first issue`, `help wanted`, `invalid`, `question`, `wontfix`, `accessibility` ("Tickets" in `docs/development.md` says when to use each) |

## Shell and paths

- Run every command with the Bash tool (Git Bash on Windows).
- Do not use PowerShell, `cmd`, `.exe` paths, drive letters or fixed home folders. Only the script
  `open-band-session.mjs` calls `cmd.exe`, for step 3 of the release run.
- Use only `git`, `gh`, `node`, `npm`, `claude`, `uv`, `specify`, POSIX `sh` builtins, and the
  standard POSIX tools that the steps use, such as `mkdir`, `sort`, `grep`, `awk`, `sed` and `sleep`.
- Do not pass `-R` with a different repo to `gh`.
- Run commands from the root of the current checkout (main checkout or worktree). Paths are relative to it.
- Never put generated text (titles, focus text, bodies, findings) inside double quotes or a heredoc
  in a shell command: backticks and `$(...)` in it would run. Write long text to a scratchpad file
  with the file tool and pass the file (`--body-file`, `git commit -F`, `-F body=@<file>`,
  `--prompt-file`). Put a short one-line text in single quotes, and write each `'` in it as `'\''`.

Tools that must be on the PATH:

| Tool | Notes |
| --- | --- |
| `git` | 2.31 or later |
| `gh` | 2.48 or later. `gh auth status` shows a login, and `gh api repos/tmathura/claude-runway --jq .permissions.push` prints `true` |
| `node` | 22.18 or later |
| `claude`, `uv` | |
| `specify` | only for Spec Kit |

If `command -v <tool>` prints nothing, stop and tell the user what to install.

Start each Bash call that needs a path with these two lines, in the main checkout and in a worktree:

```bash
MAIN="$(cd "$(git rev-parse --path-format=absolute --git-common-dir)/.." && pwd)"   # main checkout
WT_ROOT="$MAIN/.claude/worktrees"                                                    # worktree folder
```

## Naming

| Thing | Format |
| --- | --- |
| Ticket id | `#<n>`, a GitHub issue |
| Branch | `<type>/<n>-<slug>`, lowercase. The type is `bugfix` if the issue has the `bug` label, otherwise `feature`. |
| Slug | 3 to 5 words from the issue title, kebab-case, ASCII only |
| Worktree folder | `$WT_ROOT/<type>-<n>-<slug>` |
| Planning folder | `.specify/specs/NNN-<name>/` or `.specify/bugs/NNN-<slug>/`. `NNN` is the issue number padded to 3 digits ("Folder names" in `docs/development.md`). |
| Commit subject | `[#<n>] Imperative description`, 72 characters at most, no full stop at the end |
| Commit trailer | a blank line, then the `Co-Authored-By:` line that Claude Code gives for this session. Leave it out if there is none. |
| PR title | the commit subject format |
| Export branch | `export/<n>-history`, with the ticket's own number ("History export" in `EXPORT.md`) |
| Export worktree | `$WT_ROOT/export-<n>-history` |
| Export commit subject and PR title | `[#<n>] Export the history of #<n>`, exactly |

## Worktrees

- Each ticket gets one worktree under `$WT_ROOT`. Claude Code enters a worktree there without asking.
- The main checkout stays on `main`. Do not edit it for a ticket.
- If `.env` exists in the main checkout, copy it into each new worktree. Copy nothing else.
- Enter a worktree with `EnterWorktree`. Set `path` exactly as `git worktree list --porcelain` prints
  it after `worktree ` (on Windows `C:/...`, not `/c/...`).
- If the session is in another worktree, call `ExitWorktree` with `action: "keep"` first.
- `ExitWorktree` does not remove a worktree that was entered by `path`. Remove it with
  `git worktree remove` from the main checkout.

## Commands

| Purpose | Command |
| --- | --- |
| Install | `npm ci --include=dev` (with the dev dependencies that the build needs, also when `NODE_ENV=production` is set) |
| Build | `npm run build` (the `tsc` type check) |
| Test | `npm run test:short` and `npm run check-version`. The short run has the same tests as `npm test`. When it does not show the cause of a failure, run `npm test`, which also shows the skipped tests. With no `test:short` in `package.json`, run `npm test` |
| Validate | `claude plugin validate plugins/runway` (skip with a note if `claude` is not on the PATH) |
| Test the hooks | `claude plugin test plugins/runway` (skip with the same note). Keep all of its output |

Run them in this order, each time. The install runs each time when `package-lock.json` exists, also when
there is a `node_modules/` already. If it fails, run none of the other commands, and handle it as any
failed command (`workflow-manual` Step 5). Do not guess a command that is not in this table.

A step that runs these commands runs them in one `sonnet` subagent ("Subagents", below). The install of
`workflow-branch` is one command and needs none.

## Subagents

The main session keeps the verdicts, the gates, the scope decisions, the commits and the round record.
Subagents do the work in this table:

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
already, the form of the report, and these rules:

- Do not commit, stage, push, write to GitHub, ask the owner, decide a gate or the scope, or start a
  subagent.
- When you need one of these, or a command or a test fails, stop, change nothing more, and return the
  question or the failure with the output of the failed command. The one exception is the new test that must fail
  before the fix ("Failing test first" in `BUG-TRIAGE.md`).
- `/speckit-bug-fix` and `/speckit-bug-test` still write their report file (`fix.md`, `test.md`) after a
  failure, and change nothing else after it, with the same exception.
- Give the exit code and the last line of each command, and all output of the hooks test.

**One at a time.** Start no subagent while another one or a local reviewer runs. The main session changes
nothing in the checkout while a subagent runs.

**Check each report before you use it.** Run this from the root of the checkout before the call and after it.
An error in the output is a failed check:

```bash
git rev-parse HEAD; git branch --show-current; git write-tree   # the commit, the branch, the staged files
git -c core.quotePath=false ls-files -mo --exclude-standard | while IFS= read -r f; do echo "$([ -e "$f" ] && git hash-object -- "$f" || echo gone)$([ -x "$f" ] && echo ' x') $f"; done   # each other changed file, with an x when it can run
```

- The first three lines must be the same. The other lines must be the same too after the commands, a check of
  findings and `/speckit-analyze`. After `/speckit-bug-test`, only the line of `test.md` may differ. After any
  other work, only lines of files of the task may differ: read the whole diff and each new file.
- Each command must have its exit code and last line.
- Compare each text that the report cites with the file.

A report that fails this check does not count: stop and ask.

**A returned question or failure** is handled by the rules of the step that made the call: a failed test
follows `workflow-manual` Step 5 with its 3 tries, in the PR review loop too, and in an export it is a
failed export. When the output does not show the cause of a failed test, run `npm test` in a new call. When
the answer lets the work go on, it goes on in a new call that holds the answer. An answer that stops the work
starts no call.

**A late report.** The call runs in the background. Start a background timer with it: `exec sleep 7200` for an
implementation or a fix, `exec sleep 1800` for all other work. Stop the timer when the call ends. When the
timer ends first, stop the subagent with `TaskStop` and its task id. A process that it started can still run.
So only a check of findings or `/speckit-analyze` starts once more, after the state check passes. For any
other work, stop and ask.

**A lost report.** After a summary, when a subagent still runs or its report is gone, do what "A lost
report" in `RECOVERY.md` says.

## Spec Kit

- Use Spec Kit only if `$MAIN/.specify/` exists and `command -v specify` finds the CLI.
- The order is `/speckit-specify`, then `/speckit-clarify` if the spec has open questions (the owner answers them; an
  assumption that the skill wrote for a requirement that the issue leaves open is such a question too), then
  `/speckit-plan`, `/speckit-tasks` and `/speckit-analyze`. `/speckit-analyze` runs in an `opus` subagent
  ("Subagents").
- `.specify/feature.json` points to the current spec. It is per checkout and gitignored.
- `/speckit-specify`, `/speckit-plan` and `/speckit-tasks` rewrite their files. Make corrections by hand, then run `/speckit-analyze` again.

### The analyze passes

`/speckit-analyze` is required in the spec flow. Run it after `/speckit-tasks`, before the plan review, until it is
clean, and again after the fixes of each plan review round, before its end conditions. One run is a pass. It needs
`.specify/feature.json` ("Spec Kit", above). A run that fails is no pass.

1. Check each finding of the pass ("Checking review findings", below). Fix a confirmed one by hand in the spec folder,
   or write the reason to leave it; in the record of a review round, a finding that is left is a `rejected:` line. A
   conflict with the constitution is never left. A finding stays open until one of these is done, also when a later
   pass does not name it. Then run the next pass.
2. A pass is clean when it reports nothing, or only findings that were left with a reason, and no finding of an
   earlier pass is open.
3. Stop and ask after 3 passes that were not clean, or after a pass with an open finding for which nothing was
   changed: **Three more passes (Recommended)** / **Leave the open findings, each with its reason** / **Stop**. After
   the second answer, one more pass must be clean.
4. Write the record in the `## Plan comparison` section of the issue (with no issue yet: in the text of that section,
   which goes into the ticket draft later), above the `Plan review:` line:
   `Analyze: clean after <n> passes; left: <finding>: <reason>`, or `left: none`. A spec with no such line has not
   passed. When the ticket is planned again, take the old line out first.

Before a later change of a file in the spec folder, take the `Analyze:` line out of that section, so that a resume
never reads an old one. Then do the passes again and write the new line: in a plan review before its `Plan review:`
line, in a sweep ("Keeping the spec current" in `docs/development.md`) before its commit, and in a code review round
as "Code review round" in `REVIEW-LOOP.md` says. A tick in `tasks.md`, `review.md` and the issue number that
`workflow-ticket` puts in the folder are no such change.

### Planning mode

"Touches the mod" is the file test in "Is this ticket a release?" below.

| The change | Mode |
| --- | --- |
| Touches the mod and fixes a defect | Spec Kit bug triage |
| Touches the mod, anything else (behaviour, refactor, the text the band shows) | Spec Kit spec flow |
| Does not touch the mod (docs outside it, tests only, tooling, CI, Spec Kit, the workflow) | Claude plan mode |

- If the row is unclear, ask.
- A mod change never uses plan mode. Its planning-mode question offers only bug triage and the spec flow.
- Give the issue its type label before the branch is made.
- **Folder line:** the issue body ends with `Spec: .specify/specs/NNN-<name>/` or
  `Bug notes: .specify/bugs/NNN-<slug>/`. `workflow-ticket` adds it when you plan in Step 1. When you plan
  in the worktree for an issue that exists, append it yourself: read the body with
  `gh issue view <n> -R tmathura/claude-runway --json body --jq .body` into a scratchpad file, then
  `gh issue edit <n> -R tmathura/claude-runway --body-file <file>`. Before each edit of an issue, check the
  text ("Each outgoing text" in `SENSITIVE-TEXT.md`).
- On resume, mod work with no `.specify/bugs/NNN-<slug>/` or `.specify/specs/NNN-<name>/` in the branch: stop
  and ask. A plan-mode ticket that grows into mod files: stop and ask.
- **Spec flow:** pass the folder: `/speckit-specify SPECIFY_FEATURE_DIRECTORY=.specify/specs/NNN-<name>
  <description>` when the issue exists, or `.specify/specs/<name>` in Step 1, before the issue exists.
  In Step 1, first check that no untracked `$MAIN/.specify/specs/<name>/` exists. Then follow the order
  above. The plan for the review loop is `spec.md`, `plan.md` and `tasks.md`. In a worktree, check that
  `.specify/feature.json` exists after specify.

## Commit and push rules

- Starting `workflow-manual` counts as permission for every commit, push and PR it makes. It gives
  **no** permission to merge into `main` or to publish a release: do these only after the user answers
  the Step 9 question for it. The one exception: starting `workflow-auto` without `--ask-merge` gives
  permission to merge each PR that Step 9 finds ready, and to publish each release whose release run
  allows publishing.
- The permission for a ticket covers its export PR too ("History export" in `EXPORT.md`): its
  commit, push and PR, and its merge once the owner answered **Merge now** for the ticket's own PR
  (or `workflow-auto` runs without `--ask-merge`). There is no second merge question. For a ticket whose PR
  has merged already ("A merged ticket" in `resume.md`), that merge is the answer.
- Never commit or push on `main`.
- Never `git add .` or `git add -A`. Stage files by name, or use `git add -u`.
- If a hook fails, fix the cause and make a new commit. Never use `--no-verify`. Never `--amend` after
  a failed commit.
- Never force-push unless the user asks. One use of a force option is allowed, because it cannot
  overwrite anything: the first push of an export branch, which creates the branch only when the
  remote has none ("History export" in `EXPORT.md`).

## Questions to the user

- Use `AskUserQuestion` with 2 to 4 options. Put the recommended option first and add
  `(Recommended)`.
- Step skills act as soon as they are invoked, with no "proceed?" question.
- If a step skill fails, show the error and ask: **Retry (Recommended)** / **Skip** / **Abort**. Never
  offer these for a push that push protection refused ("Push protection" in `SENSITIVE-TEXT.md`).

## Reviewers

This is the only list of the reviewers. Each one has one row here and one file in
`.claude/skills/workflow-common/reviewers/`. The other files say "each local reviewer" or "each online
reviewer". `code-review` and the docs check are steps of the code review round ("Code review round" in
`REVIEW-LOOP.md`), not reviewers of this list.

**Local reviewers** run on this machine. Each one writes a blind plan, and reviews the plan and the code
("Local review loop" in `REVIEW-LOOP.md`).

| Reviewer | Record name | File | When it is missing, `workflow-auto` |
| --- | --- | --- | --- |
| Codex | `Codex` | `reviewers/codex.md` | Not ready at the start: stops before any branch is made. Later: the ticket is Not done |
| Copilot CLI | `Copilot CLI` | `reviewers/copilot-cli.md` | The same |

**Online reviewers** review the PR on GitHub ("PR review loop" in `PR-REVIEW-LOOP.md`).

| Reviewer | Record name | File | When it is missing, `workflow-auto` |
| --- | --- | --- | --- |
| Copilot on GitHub | `Copilot (GitHub)` | `reviewers/copilot-github.md` | Goes on when the request was dropped twice, and the PR says so. 3 timeouts in a row: Not done, and the run stops early |
| CodeRabbit | `CodeRabbit` | `reviewers/coderabbit.md` | Goes on without a rate-limited one, and the PR says so, as long as Copilot (GitHub) reviews the head. Otherwise waits for the limit, as the file says. 3 timeouts in a row: Not done, and the run stops early |

Each record uses the record name: a `rejected:` or `not applied:` entry, the plan comparison and the PR
body. Older records say only `Copilot`; they stay as they are.

**Sections of a file,** in this order:

- Local: Readiness check and fix; Calls; Background call; Wait and recover; Verdict words; Skip records; Outside this file.
- Online: Request; Wait and retry; Skip records; Read its review; Nothing left; Outside this file.

"Outside this file" names each script, test and doc, other than this list, that names the reviewer. It
leaves out `docs/history/` and the planning folders of merged tickets.

**Add a reviewer:**

1. Add its row to one of the tables, and its file with the sections above.
2. An online reviewer also gets an entry in `poll-reviews.mjs`, with its tests.
3. Add its record name, and the words that find its name, to `tests/reviewers.test.mjs`.
4. Write "Outside this file" last, from a search of the repo for its name.

**Remove a reviewer:**

1. Change or remove each place that its "Outside this file" names, except the ones that it says stay.
2. Delete its row and its file.
3. Add an item to "Removed reviewers", as `- <record name>: <the texts of its skip records>`, so that old
   records can still be read. The first item replaces "none."

**Removed reviewers:** none.

## Checking review findings

A finding from a reviewer is a claim, not a fact. Check each one against the code.

The first check runs in one `sonnet` subagent for all findings of the round ("Subagents"), without the ones
that one search or one file read can check. For each finding it returns the evidence, as `path:line` with
the quoted text, and a suggestion. The main session compares the quotes and gives the mark.

Also check it against the behaviour before the ticket: what `main` does without this branch. Reject a
finding that would change that behaviour, unless the issue asks for the change. If that behaviour is a
real problem, say so in the reason, so that it can get its own ticket. A finding on what the issue asks
for, or one that says this branch broke that behaviour, is checked as usual.

Mark each finding:

- **confirmed**: it is true, and the rule above does not reject it. Apply it without asking, with two exceptions: "A
  test that is on `main`" in "No requirement or contract change" in `REVIEW-LOOP.md`, and a finding that changes the
  scope ("When to ask the user" in `workflow-manual`). The second kind is never applied without the owner's answer:
  **Apply it** / **Reject it**. On "Reject it", the reason is the owner's. A fix that only brings the code back to a
  requirement or a contract is not of this kind.
- **rejected**: it is not true, or the rule above rejects it. Write the reason in one line.
- **unclear**: you cannot tell. Ask: **Apply the confirmed findings, skip the unclear (Recommended)** /
  **Choose which** / **Stop the loop**.

A rejected finding that comes back in a later round with the same point (by its meaning, not its words) and the same
evidence is rejected again with the earlier reason, with no new check. The same holds for a choice that the owner
made: do not ask it again. One with new evidence is checked again: the text it points at changed, it names a new case,
or the issue now asks for the change.

**A requirement or a contract.** A finding changes one of these when its fix changes a requirement, an
acceptance criterion, a decision, the scope, or a published contract: a setting or an option, the state
types in `plugins/runway/types/index.d.ts`, a file format, or what the band shows. A finding that shows that
the code breaks one of these counts too. A fix that only adds a test or corrects wording does not.

**A finding that is not applied.** In the reviews that end condition 3 covers ("No requirement or contract change" in
`REVIEW-LOOP.md`), a confirmed or unclear finding that is skipped gets the line
`not applied: <reviewer>: <finding>: <reason>` in the record of the round, with a blank line after it. In a plan
review, the record is the comment of the round ("The record of a plan review round" there). In the PR review loop, the
line goes in the **State** section of the PR body at once. The finding is still open. Each later round, also after a
resume, first reads the lines in the newest record, checks each finding again, and repeats its line until it is fixed
or rejected with a reason. Then the comment of that round says what happened, or the same edit of the PR body takes
the line out and says it.

**Spec review page.** Do this page step just before each push of the ticket branch, after the last
other commit: at the start of `workflow-manual` Step 8, and in step 7 of the PR review loop. A commit or a
review round alone does not build the page.

`<folder>` is the ticket's own planning folder, the one in the issue's `Spec:` or `Bug notes:` line, without the `/`
at its end. Do nothing when the issue has no such line, on an export branch, and for the folder of a merged ticket.
Otherwise, every change of the folder's Markdown must be in a commit already, other than one of `review.md`, so that
the page's snapshot is that commit, not `-wip`. When one is not, do not commit it here: Step 8, or step 7 of the PR
review loop, says where it goes. Then take the first case that fits:

- **A page that was written by hand:** leave it alone. It is one when the file, its staged copy
  (`git show ':<folder>/review.md'`) or its copy in `HEAD` has no marker of the skill (Step 1 of
  `spec-review-page`).
- **No `review.md`,** or one with a change that is not committed (a page step that was cut off):
  build it.
- **A current page:** do nothing. The page is current when this command ends with exit 0:

  ```bash
  git diff --quiet "$(sed -n '1s/^<!-- spec-review-page: generated by .*; snapshot: \([^ ]*\) -->$/\1/p' '<folder>/review.md')" HEAD -- ':(top,icase)<folder>/*.md' ':(top,exclude)<folder>/review.md'
  ```

  The page is Markdown too, so this command leaves it out. Otherwise each page commit would start a new page.

- **Any other page:** build it again.

To build the page:

1. Run the link check of `spec-review-page` Step 1 on the folder first. If it prints anything, stop and
   report, because a restore or a delete could change a file outside the checkout. Then put the last
   pushed page in the folder, so that "What moved" shows what changed since the page that a reader of the
   PR saw. Run `git fetch origin`, then
   `git ls-tree --name-only "origin/<branch>" -- '<folder>/review.md'`:
   - It prints the page: `git restore --source="origin/<branch>" --worktree -- '<folder>/review.md'`.
   - It prints nothing, or `origin/<branch>` does not exist yet: `rm -f -- '<folder>/review.md'`.

   If the fetch, the restore or the delete fails: "A failed page build" in `RECOVERY.md`.
2. Delete an old content file: `rm -f -- "<scratchpad>/content.md"`. Then note the state ("Check each report before
   you use it" in "Subagents") and `git hash-object -- '<folder>/review.md'`, when the file exists. Run
   `spec-review-page` on the folder in a `sonnet` subagent: pass the folder and the full path of the content file, and
   ask for the exit code of the build and its last line. The build passes only when the exit code is 0, the last line
   starts with `wrote <folder>/review.md`, `review.md` is new or its hash changed, no other file changed, and
   `git diff --staged --quiet` ends with exit 0. Any other result is a failed build: "A failed page build" in
   `RECOVERY.md`.
3. The main session commits the page on its own: `workflow-commit` with the description `Refresh the spec review page`
   and the file list `<folder>/review.md`. An old `review.html` in the folder stays as it is.

The page commit gets no review round, and it does not open an ended loop again.

## Blind plan

Before Claude's plan is shown, each local reviewer writes its own plan from the task alone. They do not
see Claude's plan. Run it once per ticket, in every planning mode.

1. Write `<scratchpad>/blind-plan-<n>.md` with the file tool. In Step 1, before the issue exists,
   use a short kebab-case name for the task in place of `<n>`. Put in it this request, then the
   issue title and body from `gh issue view <n>` (in Step 1: the task description), without the
   folder line:

   > Plan the change that the text below asks for, in the repo in the current directory. Read the
   > code and docs you need, but do not change any file. Give a short plan, as a list: the root cause
   > (only for a bug); the files to change, and what changes in each; the approach, and any simpler
   > option you see; the tests or checks that prove it.

   Put nothing from Claude's plan or reasoning in it. When the task uses files outside the repo, paste
   their text into the prompt file, also in a plan review, because the reviewers' sandbox reads only the
   repo. This never holds for a session transcript or a memory file ("The prompt of a reviewer" in
   `SENSITIVE-TEXT.md`). An issue that already has a `## Plan comparison` was planned before: do not run the
   blind plan again.
2. Start each ready local reviewer with the blind plan call of its file ("Reviewers"), as a background
   call ("Background calls" in `REVIEW-LOOP.md`), then plan while they run. Until every call has ended,
   write nothing in the checkout that shows Claude's plan: in the Spec Kit modes, read the code, and start
   the skill that writes the planning folder only after the calls end. Plan with the ready reviewers, or
   skip this step when none is ready. A blind-plan call that fails twice only leaves out that reviewer's
   plan. Say in the comparison which plan is missing and why.
3. When the plans are done, write a short comparison: where they agree, where they differ and why,
   and what Claude took from them. Claude's plan with those changes (the merged plan) is the plan
   for the review loop. Ask about a difference that needs the owner's decision as for an unclear finding.
4. The comparison goes in the issue body as a `## Plan comparison` section. In Step 1 it is part of the ticket draft.
   For an issue that exists, edit the body as for the folder line ("Planning mode"), but put the section above the
   folder line. `workflow-pr` copies it into the PR body. Its first line names the instructions of the owner, when
   there are any ("The plan follows them" in `workflow-auto`).
5. When the plan review loop ends, first add to that section each decision that the review added or changed (with no
   issue yet: in the draft). Check the whole body before this edit too ("Each outgoing text" in `SENSITIVE-TEXT.md`).
   Then add the record of the review as its last line (with no issue yet: after the issue and the comments of the
   rounds are made): `Plan review: <n> rounds, <reviewer> <verdict>, ...; exit: <reason>`. The verdict is the last one
   of each reviewer, or `not available`. The reason is the end condition that ended the loop ("Local review loop" in
   `REVIEW-LOOP.md`), `the owner rejected the open findings`, or `no reviewer was ready`. A plan review that has not
   ended has no such line, and a resume goes on with it. When the ticket is planned again, take the old line out
   first.

## A missing CodeQL scan

GitHub starts the CodeQL scan of a PR by itself (its default setup, with no workflow file here). A fault at GitHub
can stop that: on 2026-12-22 PR #56 and PR #57 got no scan
(https://www.githubstatus.com/incidents/m2td10j57zfm). Such a PR stays `BLOCKED` with every listed check green.
Closing and reopening the PR does not start the scan. An empty commit does. This section holds for a ticket PR
and for an export PR.

1. **Look** after the PR is opened and after each push to it, while the online reviewers work, and in Step 9 when
   the state is `BLOCKED` with every listed check green and no open thread:

   ```bash
   gh run list --workflow CodeQL --commit <head sha of the PR> --json databaseId --jq length
   ```

   `0` still 2 minutes after the push means that the scan is missing. Any other number is a scan that started:
   `gh pr checks` shows how it ends, and it is handled as any other check. A call that fails twice
   says nothing: look again in Step 9, and when it fails there too, stop and report.
2. **Start it** only when the online reviewers are done with the present head, because a push can cancel a
   review. When the round pushes a fix, that push can start the scan: look again after it. Otherwise look once
   more, and when the scan is still missing, make an empty commit with the description
   `Start the CodeQL scan of the PR` (`workflow-commit` with `--allow-empty`), and push it as each other commit.
3. **The reviews stay valid.** A head counts as reviewed when it is such an empty commit, its only parent is a
   reviewed head (or another such commit on it), and `git diff --quiet <reviewed head> HEAD` succeeds. It gets
   no new review round, and no online reviewer is waited for again, also after a resume. Before the merge, read
   the reviews, the comments and the threads that are there all the same, and answer each new finding.
4. **Twice at most.** Before each empty commit, also after a resume, count the ones on top of the branch with
   `git log -2 --format='%cI %s'`:
   - none: make the first one;
   - one: wait with a background `exec sleep` until it is 30 minutes old, look again, and make the second one;
   - two: the fault is at GitHub. Stop and ask. When the owner answers to go on (for a ticket that was held, the
     removed label), make one more.

   Never merge around the ruleset.

## Release

### Is this ticket a release?

Decide in Step 4, from the files the ticket changes:

| The PR changes | Release? |
| --- | --- |
| Anything under `plugins/runway/`, or `.claude-plugin/marketplace.json` | Yes. |
| Only files outside those: `docs/`, `tests/`, `.github/`, `.specify/`, `.claude/`, `scripts/`, `package.json`, `package-lock.json`, `tsconfig.json`, `README.md`, `CLAUDE.md`, `NOTICE`, `.gitignore`, `.gitattributes` | No |

For a release, pick the level by what users see (SemVer, as the constitution says):

| Level | When |
| --- | --- |
| Patch `X.Y.Z+1` | A fix, or a change users do not notice in the band |
| Minor `X.Y+1.0` | A new part, option or behaviour that breaks nothing |
| Major `X+1.0.0` | A part or an option removed or changed in a way that breaks use |

Then, in the same PR: run `npm run bump-version -- X.Y.Z`, add the `CHANGELOG.md` entry ("Publishing" in
`RELEASE.md`), and say the level and the reason in the PR body. These files do not count toward the 3-file
limit. Each user-facing ticket is its own release; do not batch.

## PR body

```markdown
## Problem
What was wrong, with evidence (error text, issue link, failing case).

## Change
What changed and why. Name any change to a contract, schema, CLI flag or infrastructure.

## Testing
What was checked, how and by whom: the commands that ran with their results, what CI covers, what the
owner tried. Then "Not checked:" with each thing that was not.

## Plan comparison
The issue's `## Plan comparison` section, copied.

## Review rounds
Review round (`code-review`, <the record name of each local reviewer>): <n> rounds, last result <result per reviewer>.
- Round 1: <verdict of each reviewer>; <n> fixed, <n> rejected.
- Rejected: <reviewer>: <finding>: <class>: <reason>
PR review: <n> rounds, <state> (per reviewer). The last online review that closed the loop: <reviewer>, on <short sha>.
- Round 1: <verdict of each reviewer>; <n> fixed, <n> rejected.
- Rejected: <reviewer>: <finding>: <class>: <reason>

## State
What is left open: a finding left for its own ticket, a known limit, the next useful step. "Nothing is
left open." if that is so.

Closes #<n>
```

The squash commit on `main` is this body, and the history entry of the ticket points to its sections
("History export" in `EXPORT.md`). So the body is the one record of the ticket:

- Keep the headings as they are above. The history export finds a section by its heading.
- Keep facts apart from what is only expected: "The build passed" is not "the owner tried it", and "CI
  covers it" is not "it ran". A check that did not run goes under "Not checked:".
- **Review rounds** gives one line for each round, from the first line and the entries of its record. A count that an
  old record does not give is `unknown`. A `not applied:` line is only in **State**, never here, because the loops
  read it as work that is still open. It also holds each rejected finding of both loops, with its reviewer and its
  reason. A rewrite of the body reads all three sources of the findings and drops none: `collect-rejected.mjs` (the
  round commits of `workflow-manual` Step 7), the bodies of the PR review loop commits on the branch
  (`git log origin/main..HEAD`), and the present PR body (the only place for the findings of a PR review round that
  only rejects).
- **Plan comparison** also names each option of the plan that was dropped after the planning, with the reason. Leave
  it out when the issue has none.
- Leave out **Review rounds** until there is something to report. Add no "Generated with Claude Code" footer.
- Each push to an open PR rewrites the body so it describes the branch as it is now, with no change log.
- **Check for sensitive text** before each `gh pr create` and each `gh pr edit` of a body, also
  the direct edits in "PR review loop" in `PR-REVIEW-LOOP.md`, because the text becomes a commit
  that cannot be removed without rewriting `main`. Do both checks on the body file, with
  `--merge-message` ("Each outgoing text" in `SENSITIVE-TEXT.md`). A find stops the create or edit: replace
  the value with `[removed: <kind>]`, check again, and tell the owner the kind and the place, never the
  value.
