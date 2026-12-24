# workflow: shared reference

The `workflow-*` skills read this file first. It holds the repo facts and the rules they share.
Each fact lives here once. The step skills link to it and do not repeat it.

This is a solo project. There are no team steps: no Slack, no QA handoff, no colleague review, no Flow
labels.

## Repo

| Fact | Value |
| --- | --- |
| Repo | `tmathura/claude-runway` on GitHub |
| Remote | `origin` = `https://github.com/tmathura/claude-runway.git` |
| Default branch | `main` |
| Merge style | squash: `gh pr merge --squash --delete-branch`. The repo settings and the ruleset allow no other merge method, and GitHub deletes the head branch after a merge. The squash commit is the PR title and the PR body: the repo settings are `squash_merge_commit_title=PR_TITLE` and `squash_merge_commit_message=PR_BODY`. So never pass a message to `gh pr merge` (`--body`, `--subject`), and see "PR body" for what the body must hold. |
| PR template | none; use "PR body" below |
| Branch rules | Changes to `main` go through a PR. No force-push to `main`, and no deleting it. 0 approvals needed. Bot reviewers (see "PR review loop") review each push. A PR merges only when the CI jobs `CI (ubuntu-latest)` and `CI (windows-latest)` passed, CodeQL found no error alert and no security alert of high or critical level, every review thread is resolved, and its branch has the latest `main` (ruleset "Protect main + Copilot review"). |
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
| `node` | 22.18 or later. The tests, Codex, Copilot and the review poll use it |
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
| Export branch | `export/<n>-history`, with the ticket's own number ("History export") | `export/12-history` |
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

## Spec Kit

- Use Spec Kit only if `$MAIN/.specify/` exists and `command -v specify` finds the CLI.
- The order is `/speckit-specify`, then `/speckit-clarify` if the spec has open questions, then
  `/speckit-plan`, `/speckit-tasks` and `/speckit-analyze`.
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

### Bug triage

The repo's Spec Kit `bug` extension gives `/speckit-bug-assess`, `/speckit-bug-fix` and
`/speckit-bug-test`. Use them only when `$MAIN/.claude/skills/speckit-bug-assess/` exists, and run
fix and test only for a ticket that used bug triage.

- **Order:** assess in Step 1 (main checkout) or at the start of Step 4 (worktree, for a bug issue
  that already exists), then fix in Step 4, then test in Step 5. Notes go in
  `.specify/bugs/NNN-<slug>/` and are committed with the fix. They do not count toward the 3-file limit.
- **Slug:** `NNN-<slug>` when the issue exists; in Step 1, before the issue exists, `<slug>` alone
  (`workflow-ticket` adds the number and the `Bug notes:` line). Apart from that number, keep
  the slug for the whole ticket; do not rename it to the branch slug. Before a Step 1 assess, check
  that no untracked folder in `$MAIN/.specify/bugs/` has it. Pass it as `slug=<slug>`. The `Slug:`
  line in the assess output must equal it; if not, stop.
- **Input:** pull `main` before assess in the main checkout. For an issue, pass the text from
  `gh issue view <n>`, not the URL. Before each commit of the bug folder, check that it holds no
  token, password or signed URL (constitution, "Development workflow"), and remove any you find.
- **Results:**
  - assess verdict `invalid`, or no `assessment.md` written: stop and ask;
  - assess verdict `likely valid, needs reproduction` with open `[NEEDS CLARIFICATION]` items: stop
    and ask before the fix;
  - fix status `partial` or `not-applied`, or `fix.md` recommends a new assessment: stop and ask, and
    do not run test;
  - test result `failed`, or `partial` with any failed check: a Step 5 failure;
  - test result `partial` only because a check was skipped or not run: say why in the PR body.
- **Constitution Check:** write it by hand as its own section at the end of `assessment.md`, before
  the first fix.
- **Edits:** review-loop changes to `assessment.md` are made by hand, before the first fix. Never run
  assess again over an existing `assessment.md`, and never run fix again when `fix.md` exists (also on
  resume). After a later fix (a review round), add a dated entry under "Deviations from Assessment"
  in `fix.md`, run test again, and confirm the overwrite of `test.md`.

## Commit and push rules

- Starting `workflow-manual` counts as permission for every commit, push and PR it makes. It does
  **not** give permission to merge into `main`. Merge only after the user answers the Step 9 question.
  It does not give permission to publish a release either. Publish only after the user answers the
  Step 9 release question. The one exception: starting `workflow-auto` without `--ask-merge` gives
  permission to merge each PR that Step 9 finds ready, and to publish each release whose release
  run allows publishing.
- The permission for a ticket covers its export PR too ("History export"): its commit, push and
  PR, and its merge once the owner answered **Merge now** for the ticket's own PR (or
  `workflow-auto` runs without `--ask-merge`). There is no second merge question.
- Never commit or push on `main`.
- Never `git add .` or `git add -A`. Stage files by name, or use `git add -u`.
- If a hook fails, fix the cause and make a new commit. Never use `--no-verify`. Never `--amend` after
  a failed commit.
- Never force-push unless the user asks. Commits are never amended, so plain pushes work. One
  use of a force option is allowed, because it cannot overwrite anything: the first push of an
  export branch, which creates the branch only when the remote has none ("History export").

## Questions to the user

- Use `AskUserQuestion` with 2 to 4 options. Put the recommended option first and add
  `(Recommended)`.
- Step skills act as soon as they are invoked. Do not add "proceed?" questions inside them.
- If a step skill fails, show the error and ask: **Retry (Recommended)** / **Skip** / **Abort**.

## Checking review findings

A finding from Codex, Copilot or a bot reviewer is a claim, not a fact. Check each one against the code.

Also check it against the behaviour before the ticket, that is, what `main` does without this
branch. Reject a finding that would change that behaviour, unless the issue asks for the change. If
that behaviour is a real problem, say so in the reason, so that it can get its own ticket. A finding
on what the issue asks for, or one that says this branch broke that behaviour, is checked as usual.

Mark each finding:

- **confirmed**: it is true, and the rule above does not reject it. Apply it without asking (one
  exception: "A test that is on `main`" in "No requirement or contract change").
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
contract change"), a confirmed or unclear finding that is skipped gets the line
`not applied: <reviewer>: <finding>: <reason>` in the record of the round, with a blank line after
it. In a plan review, the record is the `## Plan comparison` section. In the PR review loop, the line
goes in the **State** section of the PR body at once. The finding is still open. Each later round,
also after a resume, first reads the lines in the newest record, checks each finding again, and
repeats its line until it is fixed or rejected with a reason. Then take the line out of the issue
or the PR body, and write there in the same edit what happened: the fix or the rejection.

**Spec review page.** Do this page step just before each push of the ticket branch, after the last
other commit. Two places run it, both before `workflow-pr`: the start of `workflow-manual` Step 8, and
step 6 of the PR review loop. A commit or a review round alone does not build the page.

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
2. Run `spec-review-page` on the folder (pass it). The build must print `missing anchors: 0`. A
   build that fails is a step skill that fails ("Questions to the user"), but ask only **Retry
   (Recommended)** / **Abort**: a skipped build would push a stale page, and the constitution
   asks for a page that matches the Markdown at each push.
3. Commit the page on its own: `workflow-commit` with the description `Refresh the spec review page`
   and the file list `<folder>/review.html`. This rule is the request to commit that
   `spec-review-page` Step 5 waits for.

The page commit gets no review round, and it does not open an ended loop again.

## Blind plan

Before Claude's plan is shown, Codex and Copilot each write their own plan from the task alone. They
do not see Claude's plan, so they can find a simpler approach or a different root cause. Run it once
per ticket, in every planning mode.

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
2. Start each ready reviewer with `exec node "$CODEX" task --prompt-file "<file>"` (`$CODEX` and the
   Copilot script as in "Codex and Copilot review loop"; "Background calls" there), then plan while
   they run. `task` without `--write` is read-only, and it starts a fresh thread, so it cannot see
   this session. Until both calls have ended, write nothing
   in the checkout that shows Claude's plan: in the Spec Kit modes, read the code, and start the
   skill that writes the planning folder only after the calls end. A plan-mode plan lives outside
   the checkout. Install and ready checks are as in "Codex and Copilot review loop": plan with the
   ready ones, or skip this step when none is ready. A blind-plan call that fails twice only leaves
   out that reviewer's plan; a stopped call is handled as "Background calls" says. Say in the
   comparison which plan is missing and why.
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
   of each reviewer, or `not available`. The reason is the end condition that ended the loop ("Codex
   and Copilot review loop"), `the owner rejected the open findings`, or `no reviewer was ready`. A
   plan review that has not ended, also one that the owner stopped, has no such line, and a resume
   goes on with it. When the ticket is planned again, take the old line out first.

## Codex and Copilot review loop

Two reviewers, Codex and Copilot, take the same commands. Find each reviewer's newest installed
folder once per run:

```bash
ls -d ~/.claude/plugins/cache/openai-codex/codex/*/ | sort -V | tail -1        # Codex
ls -d ~/.claude/plugins/cache/tmathura-copilot/copilot/*/ | sort -V | tail -1  # Copilot
```

If a command prints nothing, that reviewer is not installed. Tell the user how to install it, and
leave it out:

- Codex: `/plugin marketplace add openai/codex-plugin-cc`, then `/plugin install codex@openai-codex`.
- Copilot: `claude plugin marketplace add tmathura/copilot-plugin-cc`, then
  `claude plugin install copilot@tmathura-copilot`.

Then call each script with the literal folder path that was printed. Inside a ticket worktree, the
worktree guard refuses `node "$VAR"` with a computed path. Below, `$CODEX` stands for
`<printed folder>scripts/codex-companion.mjs` (and Copilot's `scripts/copilot-companion.mjs`):

```bash
node "$CODEX" setup --json   # must say "ready": true; if not, tell the user to run /codex:setup (or /copilot:setup) and leave that reviewer out
node "$CODEX" adversarial-review --wait --scope working-tree '<focus text>'            # uncommitted work, Spec Kit plans
node "$CODEX" adversarial-review --wait --scope branch --base origin/main '<focus text>' # committed code
node "$CODEX" task --prompt-file "<scratchpad>/plan-review.md"                         # a plan-mode plan
```

- Each round, run both reviewers at the same time: two foreground Bash calls in one message, each
  with the longest Bash timeout (600000 ms). Give both the same scope and focus text. (The code
  review round runs them in the background, below.)
- If only one reviewer is ready, run the loop with that one. If neither is, skip the loop. (The
  code review round still runs `code-review` and the docs check, below.)
- Branch scope reads commits only. Commit first.
- A plan-mode plan is outside the repo. Write the plan and the request into the prompt file.
- The focus text names the agreed plan. It asks the reviewer to check that the work does what the
  plan says and nothing more, and to look for failure paths that have no test.
- It also says to skip the spec review page ("The spec review page is not reviewed", below).
- Each round: run the reviewers, then check the findings of both (see above). Tag each finding with
  its reviewer. When both find the same thing, check it once.

The loop ends when one of these is true. Test them in this order:

1. The round has findings, and every one of them was rejected in an earlier round and is rejected
   again in this one.
2. Every reviewer that ran says `approve` in each of its calls, and no finding is confirmed or unclear.
3. No confirmed finding of the round changes a requirement or a contract ("No requirement or
   contract change", below). In `workflow-manual`, the owner must also choose to end the loop.

No loop ends while a finding with a `not applied:` line ("Checking review findings") is still open,
also when no reviewer named it again or no reviewer is ready any more.

Until then, keep going without asking. Ask only the questions of "No requirement or contract
change" (below), the question for an unclear finding (see "Checking review findings"), or, when 10
rounds have run: **One more round (Recommended)** / **Reject the open findings, each with its
reason** / **Stop**. No finding is open at the merge: the constitution allows a merge only when each
one is fixed or rejected with a reason.

### The spec review page is not reviewed

The page is `<folder>/review.html`, where `<folder>` is the ticket's planning folder ("Spec review
page" in "Checking review findings"). Below it is `<page>`; write its real path from the repo root.
It is a generated copy of the other files in its folder. When the folder has or had a page on this
branch, and `spec-review-page` built every version of it, these all get the text below: each focus
text and each prompt file of a review, `code-review` and the docs check, in every round, also in the
PR review loop.

`Skip <page>. It is generated from the other files in its folder. Do not read it and report no
finding on it, also when the review context shows it.`

The skill built every version when both commands print nothing and no error. They list each version
that does not carry the skill's marker: the first in the commits of the branch and in the commit
that it started from, the second in the working tree.

```bash
git grep -L -e '^<!-- spec-review-page: generated by' $(git rev-list origin/main..HEAD) $(git merge-base origin/main HEAD) -- ':(top)<page>'
git grep -L --untracked --no-exclude-standard -e '^<!-- spec-review-page: generated by' -- ':(top)<page>'
```

The exit code says nothing here: it is 1 when nothing is listed. When a version is listed, the page
is reviewed like any other file, with no such text.

The bot reviewers and the sensitive-text check still read the page.

### No requirement or contract change

End condition 3 covers the plan review, the code review round, and the Codex and Copilot rounds
inside the PR review loop (step 4 there). It does not cover the bot reviewers.

Test it after the fixes and the checks of the round, and before its record. "A requirement or a
contract" in "Checking review findings" says which findings count. It does not hold when:

- a finding is unclear;
- a reviewer that was ready when the round started (in a code review round also `code-review` with
  the docs check) gave no report to a call of the round, also after a retry. For each Codex and
  Copilot call of these reviews, the rules of "Background calls" for a call that fails or is stopped
  hold. `code-review` keeps its own rule ("Code review round");
- the round leaves a `not applied:` line.

When it holds, `workflow-manual` asks: **End the loop here (Recommended)** / **Run one more
round**. `workflow-auto` ends the loop, and lists the findings of the round under "To verify".

**A test that is on `main`.** In the reviews that end condition 3 covers, a fix that changes such a
test is not applied without a question, unless the issue names that test as changed on purpose.
`workflow-manual` asks first, and `workflow-auto` uses its row "A test would need changing". When
the owner says no, the finding is rejected with the owner's reason, or it gets a `not applied:`
line.

**The head check.** In the code review round and in step 4 of the PR review loop, note
`git rev-parse HEAD` before the reviewers start. That is the reviewed head. When end condition 1 or
2 holds, no more is needed. To test end condition 3, read `HEAD` again just before the record, also
after an answer of the owner:

- `git diff --quiet <noted head> HEAD` succeeds: the content is the same (an empty commit, for
  example). The head that you read last is now the reviewed head.
- It ends with exit 1: the head moved, and end condition 3 does not hold. Write
  `head moved: the next round reviews the whole branch` in the record, and run that round. In the
  code review round, that is `--scope branch` as always, and `code-review` gets the whole branch. In
  step 4 of the PR review loop, whose fixes are not committed yet, write the line in the **State**
  section of the PR body until that round has run, and run each reviewer twice: with
  `--scope branch --base origin/main` and with `--scope working-tree`.
- Another exit code is a git error: stop and report it.

**The record** of a round that ends by end condition 3:

- plan review: the `Plan review:` line ("Blind plan", point 5), with the reason
  `no finding changed a requirement or a contract`;
- code review round: the round commit. Its body ends with these two lines, each with a blank line
  before it, and then the commit trailer: `reviewed head: <sha>` and
  `loop ended: no finding changed a requirement or a contract`. After the commit, check that
  `git rev-parse <round commit>^` prints that head. If not, run the next round on the whole branch;
- PR review loop: the body of the commit of step 5 there, with the same `loop ended:` line at its
  end. It is about the Codex and Copilot rounds of step 4 only.

**Resume.** A resume does not open an ended loop again:

- plan review: when `## Plan comparison` has a `Plan review:` line, go on with the step after the
  plan review;
- code review round: read the newest `Address review round` commit. Its `loop ended:` line counts
  only when its `reviewed head:` is the parent of that commit. Then skip the rounds of
  `workflow-manual` Step 7, and go on with the first step after Step 7 that is not done. Step 8 starts
  with the page step ("Spec review page"). A new loop starts all the same when a merge
  commit or a new Step 4 change came after that commit. An empty commit with one parent, a
  commit of the spec review page and the commits of the PR review loop start no new loop;
- PR review loop, when no new loop of Step 7 starts and Step 8 is done for the last one, the first
  case that fits:
  1. The PR body has a `head moved:` or `not applied:` line, or fixes of this loop are not
     committed, or a commit is not pushed that is not empty and comes neither from step 5 there nor
     from the spec review page: go on at step 2 there. Do not skip step 4. With a `head moved:` line
     or such a commit, run it with both scopes that "The head check" gives.
  2. The newest commit is one of step 5 there (a commit of the spec review page or an empty one can
     follow it), and no bot has reviewed that head yet: go on at step 6 there. Its push and its new
     PR body are safe to repeat.
  3. Otherwise: go on at step 1 there.

### Background calls

The blind plan and the code review round start Codex and Copilot as background Bash calls
(`run_in_background`). Read each call's output when it ends.

In each background Bash call that may be stopped with `TaskStop`, the last command is
`exec <command>`, and nothing else in the call starts a process. Only these may come with it: the
`MAIN=` and `WT_ROOT=` lines before it, a `cd "<dir>" &&` in front of the `exec`, and an input
redirect from a file, `< "<file>"`, at its end. The command starts with a program name or with
`env`, never with `VAR=value`. For example:

```bash
exec sleep 1800
exec node "<printed folder>scripts/copilot-companion.mjs" task --prompt-file "<file>"
```

The reason is that on Windows, `TaskStop` ends the Git Bash shell. A Git Bash tool that the shell
started, such as `sleep.exe` or `env.exe`, can stay running. With `exec`, the shell becomes the
program, so `TaskStop` ends it. `exec` does not end the processes that the program started, such
as a reviewer's Copilot or Codex. The rules for a possible leftover process still apply to them.

- Start a background `exec sleep 1800` with each call (a retry too), so that you are called again
  after 30 minutes. Stop the timer with `TaskStop` when its call ends.
- A call that ended with an error, or with no plan or no verdict, runs once more.
- A call that still runs when its timer ends is stopped with `TaskStop` and does not run again,
  because its reviewer process may still run. Name it in the report as a possible leftover process.
- A reviewer whose call was stopped, or whose review call (of the plan, the code review round or
  step 4 of the PR review loop) failed twice in one round, is not ready for
  the rest of the ticket, and the rules for a reviewer that is not ready apply. (A blind-plan call
  that failed twice: see "Blind plan".)
- A failed call never counts as `approve`.

### Code review round

`workflow-manual` Step 7 reviews the committed branch with three reviews at once in each round:

- Codex and Copilot with `--scope branch --base origin/main`, as background calls
  (`exec node "$CODEX" adversarial-review ...`, as "Background calls" says);
- while they run, `code-review` and the docs check that Step 7 describes, on a range of commits.
  Look only at the commits made on this branch itself, not the ones that a merge brought in
  (`--first-parent`). Find the newest one that is a merge commit (it has two or more parents) or
  has the subject `[#<n>] Address review round <k>`. The command prints it as
  `<sha>|<parents>|<subject>`. If it prints nothing, the branch has no such commit:

  ```bash
  git log --first-parent --format='%H|%p|%s' origin/main..HEAD | grep -m1 -E '^[0-9a-f]+\|([0-9a-f]+( [0-9a-f]+)+\||[0-9a-f]+\|\[#<n>\] Address review round [0-9])' || true
  ```

  Then:
  - an `Address review round` commit: review only the commits since the last round, `<sha>^..HEAD`.
    Step 7 makes this commit directly on the head that the round reviewed, so `<sha>^` is that
    head. This range shows `code-review` only the commits made since the last round. It also
    works after a resume. When the body has a `head moved:` line, or a `reviewed head:` that is not
    `<sha>^`, review the whole branch, `origin/main...HEAD`;
  - a merge commit, or nothing (the first round): review the whole branch, `origin/main...HEAD`.

The round waits for all three. A `code-review` or docs-check finding is checked like any other
finding. For the end rule above, `code-review` with the docs check counts as one more reviewer. It
says `approve` when it ran, reported, and has no finding left that is not rejected. An empty list
of findings is a report. A `code-review` run that fails, or ends with no report, never counts as
`approve`. Handle it as a step skill that fails ("Questions to the user"). When neither Codex nor
Copilot is ready, skip only their part of the round. `code-review` and the docs check still run.
The PR names Codex and Copilot as not available.

`code-review` keeps no record between rounds, and each fix gives it new text to find small points
in. So the round keeps its own record:

- **The record.** The `[#<n>] Address review round <k>` commit body gives each rejected finding
  as an entry, `rejected: <reviewer>: <finding>: <reason>`, with a blank line after it. A repeat
  that is rejected again for the same reason gets no new entry. The lines `not applied:`,
  `head moved:`, `reviewed head:` and `loop ended:` go in the same body, each with a blank line
  before it. Every round commit has `reviewed head:`. A round that fixes nothing but has a new entry
  or one of the other three lines still commits: pass `--allow-empty` to `workflow-commit`. A round
  that fixes nothing and has none of them makes no commit.
- **The round number** is the number of round commits on the branch plus one. A merge of
  `origin/main` does not reset it, and PR review loop commits have another subject:

  ```bash
  git rev-list --count --first-parent --grep='^\[#<n>\] Address review round [0-9]' origin/main..HEAD
  ```

- **Rejected findings reach `code-review` (from round 2 on).** At the start of each round, collect
  the `rejected:` entries from the round commits only:

  ```bash
  node .claude/skills/workflow-common/collect-rejected.mjs <n>
  ```

  The collector exits 1 and names the commit and the line when an entry is in another form; handle
  it as a step skill that fails ("Questions to the user"). Commits are never amended, so the owner
  decides how to repair the record.

  Give `code-review` the range, then this text and the whole list:
  `Earlier review rounds rejected these findings, with these reasons. Do not raise them again in
  other words; raise one only with new evidence:`. The docs check and the `code-review` run in the
  PR review loop step 5 use the same list. When PR review loop step 5 repeats within one PR
  review loop round, the list also holds the findings that it rejected earlier in that round.
  Every finding that is still reported is checked as above.
- **A range with nothing to review.** In a Step 7 round on `<sha>^..HEAD`, skip `code-review` and
  the docs check when every commit of the range changes nothing, or only the spec review page. That
  is so when this command succeeds and prints nothing:

  ```bash
  git log --first-parent --format=%h <sha>^..HEAD -- ':(top)' ':(top,exclude)<page>'
  ```

  It looks at each commit, so it also lists a change that a later commit undoes. Leave out the
  `':(top,exclude)<page>'` when the ticket has no page, or when the page is reviewed ("The spec
  review page is not reviewed"). A round on the whole branch never skips.

  As an exception to the rule above, the two then count as `approve`. Record
  `code-review: skipped, every commit exempt` and `docs check: skipped, every commit exempt` in the
  report of the round, in the round commit when the round makes one (each with a blank line before
  it), and as their last result in the PR body's **Review rounds** when it is the last round. These
  lines alone make no round commit.

## PR review loop

Bot reviewers review a PR that is not a draft. Treat every reviewer's findings the same way. Each
reviewer is one row here and one entry in `poll-reviews.mjs`; to add a reviewer, add both.

### Bot reviewers

| Reviewer | Login | Starts | Trigger it again | Findings live in |
| --- | --- | --- | --- | --- |
| Copilot | `copilot-pull-request-reviewer` | Every push. It drops a request that arrives while it still reviews an earlier push; the poll reports that as exit 4 | `gh pr edit <n> --add-reviewer "@copilot"` | Threads; "previously missed" list in the review body |
| CodeRabbit | `coderabbitai` | Pushes, until it pauses itself ("Reviews paused" in its summary comment). A rate-limited CodeRabbit (status "Review rate limited") has not reviewed the head: wait the time its summary comment gives (a background `exec sleep`, as "Background calls" says; a foreground one is blocked), then post `@coderabbitai review` | `@coderabbitai review` as a PR comment (one review of the new commits) | Threads; "outside diff range" comments in the review body; the summary comment |

Each round:

1. **Wait for every reviewer on the current head.** Get the head SHA (`git rev-parse HEAD`) and the
   PR number. If CodeRabbit is paused, post `@coderabbitai review` first. Then wait in the background
   (`run_in_background: true`). You are called again when it ends:

   ```bash
   node .claude/skills/workflow-common/poll-reviews.mjs <head sha> <pr number> [--no-copilot]   # 60 tries, 30 s apart
   ```

   Exit 0: every reviewer is done. Exit 1: timed out; it prints which reviewer is still pending.
   Exit 2: bad arguments (it prints the usage line; the SHA must be the full 40 characters) or `gh`
   failed (it prints "gh failed"). Exit 4: Copilot dropped its request: 2 minutes after the poll
   started, the PR timeline has no `copilot_work_started` event since the request (it prints the
   request time). `--no-copilot` waits for CodeRabbit only. The poll is a Node script because the worktree guard blocks shell loops that
   call `gh`.

   - Exit 4: trigger Copilot again (table above) and poll again. A second exit 4 for the same head:
     Copilot is not available for this head. Name it in the PR body's **Review rounds** as
     "Copilot: not available (request dropped twice)" right away (`workflow-pr`), then poll again
     with `--no-copilot` until CodeRabbit is done. A new head starts with Copilot again. Exit 4 is
     not a timeout, never asks, and is counted apart from the timeout re-trigger below.
   - Never push while a reviewer is still working: a push cancels CodeRabbit's review ("Pull request
     base or head changed"). Make fixes locally and push after the poll ends. This holds between an
     exit-4 poll and the next poll too: CodeRabbit may still be reviewing.
2. **Read everything.** Read the whole body of every bot review since the last round, on any commit,
   not only the head SHA, because a body can hold findings with no thread (see the table). Read each
   reviewer's summary comment too. Then read every thread, resolved or not:

   ```bash
   gh api graphql -F owner=tmathura -F repo=claude-runway -F n=<pr> -f query='
     query($owner:String!,$repo:String!,$n:Int!){ repository(owner:$owner,name:$repo){ pullRequest(number:$n){
       reviews(last:100){ nodes{ author{login} commit{oid} state body } }
       reviewThreads(last:100){ nodes{ id isResolved isOutdated path line
         comments(first:100){ nodes{ databaseId author{login} body } } } } } } }'
   gh api --paginate repos/tmathura/claude-runway/issues/<pr>/comments --jq '.[] | select(.user.type == "Bot")'
   ```

   The query reads the last 100 reviews, the last 100 threads and the first 100 comments of each
   thread. When a list comes back with 100 entries, read the earlier ones too (`before:` with
   `pageInfo { startCursor }`, or `after:` for comments) before the end check.

   A finding that lives only in a review body gets one PR comment (`gh pr comment <pr> --body-file
   "<file>"`) that says what happened to it.

3. **Check the findings** (see above). Fix the confirmed ones by hand. Run the commands from
   "Commands". If nothing was changed (every finding was rejected, or there were none) and the PR
   body has no `not applied:` or `head moved:` line, skip steps 4 to 6: reply and resolve (step 7), update the PR body with `gh pr edit <n> --body-file "<file>"`
   (nothing to push; the body keeps every rejected finding and is checked for sensitive text
   first, as "PR body" says), and check the loop's end rule below.
4. **Run Codex and Copilot rounds on the fixes** with `--scope working-tree` and the findings as the focus.
   When `git status --porcelain` is empty, use `--scope branch --base origin/main`. Check their findings too. If you fix any of them, run the commands from "Commands" again. Go on
   until one of the end conditions of "Codex and Copilot review loop" holds.
5. **Review the diff:** Read "Code review round" before this step. `code-review` on the working diff, with the list of rejected findings
   ("Code review round"), then the docs check of `workflow-manual` Step 7. Both skip the spec review page ("The spec review page is not reviewed"). Check the findings, fix the confirmed ones, run the commands from "Commands" again, and
   repeat until no confirmed finding is left. Then **commit** with `workflow-commit` and the
   description `Address PR review round <k>` (`<k>` is the round of this loop). The body lists
   each finding and what happened to it. With no change to commit, pass `--allow-empty`, so that
   the record is kept.
6. **Push and rewrite the PR body.** Do the page step ("Spec review page" in "Checking review
   findings"), then invoke `workflow-pr`.
7. **Reply to every thread and resolve it.** Say what was done, or why the finding was rejected. Write
   the reply to a file and pass it with `-F body=@<file>`, because backticks in a quoted string run as
   commands:

   ```bash
   gh api -X POST repos/tmathura/claude-runway/pulls/<pr>/comments/<comment databaseId>/replies -F body=@"<file>"
   gh api graphql -f query='mutation($id:ID!){ resolveReviewThread(input:{threadId:$id}){ thread{ isResolved } } }' -F id=<thread id>
   ```

8. If you pushed, the push starts new reviews: go back to step 1.

If the poll times out (exit 1), trigger the pending reviewer again once (table above) and poll
again. If it still times out, ask: **Wait longer (Recommended)** / **Treat <reviewer> as
unavailable** / **Stop**. An unavailable reviewer counts as done for this head. Name it, as not
available, in the PR body's **Review rounds** right away (`workflow-pr`); the constitution
allows the merge only when the PR says so.

The loop ends only when every reviewer is done with the current head (the poll exits 0, the user
marked it unavailable, or a second drop marked Copilot unavailable for that head), all its reviews have been read, and one of these is true:

- No reviewer reported a new finding for that head, and no thread is open. A clean CodeRabbit review
  can be only a success status, or a successful `CodeRabbit` check run whose summary starts "Result:
  Success - Review completed", with no review object. A status, or a run's title or summary, that
  says "paused", "rate limit" or "limit reached" is not a review of the head.
- Every finding left for that head was rejected with its reason, in this round or an earlier one,
  each thread got a reply and is resolved, and nothing was pushed after that head.

Keep going without asking while every finding is confirmed and fixed, including rounds started by a
push the user asked for. Ask only for an unclear finding, for a question of the Codex and Copilot
loop in step 4, or when 20 rounds have run: **One more round (Recommended)** / **Reject the open
findings, each with its reason** / **Stop**. A finding is never left open (see the Codex and Copilot
loop above).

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

Then, in the same PR: run `npm run bump-version -- X.Y.Z`, add the `CHANGELOG.md` entry below, and
say the level and the reason in the PR body. The version files and the `CHANGELOG.md` entry do not
count toward the 3-file limit. Each user-facing ticket is its own release; do not batch.

### Release run

The run that Principle V asks for before a release is published. It is done after the merge, on the
owner's system, on the merge commit. It covers what Principle V lists, nothing more. Claude does
steps 1, 2 and 4. Step 3 needs a person who sees the band, so the owner does it.

**Where.** Only on the owner's system, which is Windows today. If `node -p process.platform` does
not print `win32`, the run is `unsure`: claim the version and write the record (Setup steps 1 and
2, but create no path), with the result `waits`, so the release waits for the owner and later runs
see it. That record also gives the owner the command to paste for step 3, under "What the
owner does". The owner makes a checkout of the merge commit on their own system, for the mod.
The settings file is a workflow tool and comes from the owner's main checkout, because a merge
commit from before this script does not have it:
`claude --settings '<main checkout>/.claude/skills/workflow-common/band-session-settings.json' --plugin-dir '<checkout of the merge commit>/plugins/runway' 'Say OK.'`.
Such a record (no path, result `waits`) is the one record the owner may delete, so that a
run on the owner's system can claim the version.

**Safety.** Use the real `claude` CLI and the login already there. Never print or store a token.
Never print the environment (`env` or `printenv` with no command, `set -x`). The table notes are
short summaries in your own words, not raw output, and they give figures only: never the text of a
prompt or an answer.

**Tag check.** Every check of where the tag `vX.Y.Z` points is this one check:

1. Run `git -C "$MAIN" ls-remote origin "refs/tags/vX.Y.Z" "refs/tags/vX.Y.Z^{}"`. If the command
   fails, the check fails. A failed check is never a pass and never "no tag": each place that does
   the check says what follows.
2. `ls-remote` also matches a name at a slash inside a longer one (`refs/tags/x/refs/tags/vX.Y.Z`),
   so use only the lines whose second column is exactly `refs/tags/vX.Y.Z` or
   `refs/tags/vX.Y.Z^{}`. With no such line, there is no tag.
3. The tag's commit is the SHA on the `refs/tags/vX.Y.Z^{}` line (an annotated tag; the
   `refs/tags/vX.Y.Z` line is the tag object). With no `^{}` line, it is the SHA on the
   `refs/tags/vX.Y.Z` line (a lightweight tag).
4. Compare that SHA with the full merge commit, in lower case. The tag is on the merge commit, or
   it is not (it points to another commit, or to an object that is not a commit).

**Record.** Keep a record in `$WT_ROOT/release-run-X.Y.Z.md`. The record and the path below are
under `$WT_ROOT`, not in a session's scratchpad, so a new session can find them. The record is the
version's claim and its history, so it is never deleted. Each check in "Release run" that
compares two SHAs compares them in lower case. It holds:

- the PR and its ticket, the version and the merge commit;
- the path, marked `created` once this run made it, or `existed before` when Setup found it there;
- each step's result as it ends;
- for step 3, the line `Test session: asked for`, written just before the script that opens the
  test session runs;
- whether the table is posted;
- the cleanup state: `open`, `manual` or `closed`;
- the result, set by "Result", "Publishing" and "Before a run, read every record" (below):
  `failed`, `waits`, `ready` or `published`. `ready` means that the run allows publishing and the
  publish has not ended. A record with no path gets
  the result `waits` when it is written ("Where", or the hold in Setup step 1);
- the line `publish answer: publish`, written when the owner answers **Publish** (or, in
  `workflow-auto` with `--ask-band` and no `--ask-merge`, when the run goes on to publish with no
  question), before "Publishing" starts;
- the fix ticket's number, for a `failed` result;
- the time of the last update.

A record is finished when it has no `hold:` line (the owner removes it), its cleanup state is
`closed`, its table is posted (a record with no path needs none), and one of these is true:

- its result is `published`;
- its result is `failed` and it names a fix ticket. When the failed version was itself a release
  fix ("Result"), it also needs the line `checked by owner`;
- it has the line `checked by owner`. The owner adds it when nothing more is to be done, for
  example for a version the owner decides not to publish;
- it has no path and the result `waits`, none of the cases above applies, and the run table on
  its PR is the proof that the run passed ("Table as proof" in Setup step 1). Such a record was
  made where no run happened: by "Where", or as the hold that Setup step 1 writes. Use the PR and the merge commit that the
  record names; a record that does not name both is not finished. Check these facts directly, and
  do not run the "A release exists" case for it, because that case asks whether the record is
  finished:
  1. `gh pr view <pr> --json state,mergeCommit` shows `MERGED` and a merge commit that equals
     the one in the record. A short SHA in the record (7 or more hex characters) matches when
     the full SHA starts with it. Use the full
     SHA below.
  2. `gh release view vX.Y.Z` shows a release that is not a draft, and the tag check shows its
     tag on that merge commit.
  3. The table is the proof, by the steps of "Table as proof".

  Check this each time you read the record, and leave the record as it is. A PR number that is
  not a pull request (`gh pr view` prints `Could not resolve to a PullRequest`), a PR that is not
  merged or that has another merge commit, a release that is not found, a draft, no tag, a tag that
  is not on the merge commit, or a table that is no proof makes the record not finished: the owner
  fixes it as for any record that is not finished. A query to GitHub that fails twice for another
  reason (also the tag check) makes the record not finished for this read only. Report the query
  error as the cause, not as a task for the owner: the next read checks the record again.

The result `ready` alone does not make a record finished.

A record with no path (no run happened: "Where", or a release found by Setup step 1) has the
cleanup state `closed` from the start and needs no table.

Claude never writes `checked by owner`, never sets a `manual` record to `closed`, and never sets
`published` on a record whose run it did not do: those are the owner's.

Before a run, read every record:

- This session's own record (after a summary, the summary or the `workflow-auto` report names the
  version) whose result is not set and whose cleanup state is not `manual`: wait until its
  background calls have ended, then go on with the run from the record, without running Setup
  again.
- This session's own record whose result is `ready`, when it is not finished (the rules above
  come first: a record with `checked by owner` is finished, and nothing resumes it), has no
  `hold:` line and no `checked by owner`, its cleanup state is `closed` and its table is posted:
  the publish has not ended. Do not run Setup or the steps again. Read every release with this
  tag, drafts too (the tag endpoint does not show drafts, and `gh release view` can print
  "release not found" for a failed query):

  ```bash
  gh api --paginate repos/tmathura/claude-runway/releases --jq '.[] | select(.tag_name == "vX.Y.Z") | .draft'
  ```

  - The command worked and printed nothing (no release with this tag): go back to the workflow's
    publish step. With the line `publish answer: publish` in the record: "Publishing", with no
    question. Without it, look for an answer of the owner that the record does not hold yet (the
    summary or the `workflow-auto` report keeps it). Use such an answer only when it names this
    version and its merge commit, so an answer for an earlier release is never taken. **Publish**
    writes `publish answer: publish` and goes on as above; **Not now** sets `waits`, and the
    workflow goes on with the history export. When no such answer is found, or the match is not
    clear, the question is still open: `workflow-manual`, and `workflow-auto` with `--ask-merge`,
    show the summary and the notes preview and ask **Publish** / **Not now** again;
    `workflow-auto` with `--ask-band` and no `--ask-merge` writes `publish answer: publish` and
    publishes with no question.
  - The command worked and printed one or more lines (GitHub can keep a draft next to a
    published release): when a line is `false` (not a draft), do "After publishing" in
    "Publishing" with that release, without a second read; its checks set `published` or
    `waits`. When all are drafts, set `waits`: the release waits for the owner.
  - The command fails (also after it printed some pages): try once more, and the second try
    decides by the two cases above. When it fails again, set `waits`, with the query error as the
    note: the release waits for the owner.

  After each of these, go on with the rest of the workflow (the history export, the report).
- Any record with a path (a run happened) whose table is not posted, whose PR is known, and whose
  run has ended (cleanup state `closed` or `manual`, or a last update more than 2 hours old): post
  its table as "Table" says, with unfinished steps as `unsure`. A run that may still be going posts
  its own.
- Any other record that is not finished, this session's own too: do not touch it otherwise. Report
  it to the owner (`workflow-auto`: "For you"; `workflow-manual`: the Step 9 report), and say
  whether its last update is less than 2 hours old: then it may be a live run in another session.
  `workflow-auto` stops before the queue. A record that is not finished only because a query to
  GitHub failed (the last case of the finished records) asks nothing of the owner: report the
  query error, and the next read checks it again. For any other, the owner first checks that the
  run is not live (its last update), then finishes it by hand: deletes only the path this run
  created (a path that was there before the run is resolved by hand, not deleted), posts the
  table, creates the fix ticket or publishes, and updates the record.

**Setup.**

1. Run `gh release view vX.Y.Z`:
   - The command fails for another reason than "release not found": run it once more. If it fails
     again, stop and report the version to the owner (`workflow-auto`: "For you", and it stops
     the run early). A query error is no fault in the release, so write no record and no `hold:`
     line: the next run asks again.
   - A release exists: there is nothing to run when it is not a draft, the tag check shows its tag
     on the merge commit, and one of these is true:
     - the record for vX.Y.Z is finished by one of the first three cases in "Record", with the
       result `published` or the line `checked by owner`. A finished `failed` record without
       `checked by owner` does not count: a failed version gets no release. (The last case in
       "Record" is not asked here: this case checks the table itself, once.)
     - the run table on the PR is the proof ("Table as proof", below).

     A query to GitHub in this case (a `gh` call, or the tag check) that fails: run it once
     more. If it fails again, stop and report it, as for `gh release view` above: write no record
     and no `hold:` line. In every other case, the release waits for the owner.
   - No release exists: claim the version by creating the record, in a way that fails when it
     exists: `mkdir -p "$WT_ROOT"`, then `(set -o noclobber; : > "$WT_ROOT/release-run-X.Y.Z.md")`.
     Only one run can claim a version. If the create fails, touch no path and no record, and
     report it to the owner: the version was claimed before (its record says how that run ended),
     or the file could not be made. The release run ends there, with no "Result"
     (`workflow-auto`: "For you", and it stops the run early).

   When a release exists and waits for the owner, report it, and keep the hold for later runs.
   The release run ends here, with no "Result". This step makes no query of its own: it uses
   what this Setup found.
   - no record: create one with the `noclobber` command above. It names the PR and the merge
     commit (the full SHA), and has the result `waits` and no path;
   - a record with no path, the result `waits` and no `hold:` line, that none of the first three
     cases in "Record" makes finished: when it names this PR and this merge commit (the same
     test as the last case in "Record", so a short SHA counts), only report it, whatever made the
     release wait, so a later fix still clears it. In every other case (it names another PR or
     merge commit, or does not name both), append the line `hold: <what is wrong>` to it, so that
     a version set twice keeps its hold. The owner who fixes such a record removes that line too;
   - any other finished record: append the line `hold: <what is wrong>` to it;
   - any other record that is not finished: it already blocks later runs, so only report it.

   The owner clears the hold by completing the record by hand until it is finished, for example
   with `checked by owner`. The last case in "Record" also makes a record with no path finished
   with no change by the owner, once the table on its PR is the proof.

   **Table as proof.** The record is not in git, so a checkout that did not do the run has no
   record of it. The run table on the merged PR is then the proof that the run passed. This
   applies only where no run happened in this checkout: it has no record for vX.Y.Z, or one with
   no path, the result `waits` and no `hold:` line, that names this PR and this merge commit (the
   same test as the last case in "Record"). A record of a run that happened here keeps its
   meaning.

   1. Find the comment with the query in "Table". The owner's login there is the repo owner,
      `gh repo view --json owner --jq .owner.login`. If there are several, use the newest (the last
      id). No such comment is no proof.
   2. Read its body with `gh api repos/tmathura/claude-runway/issues/comments/<id> --jq .body`.
      Its whole first line, without a `\r` at its end, must still be `Release run vX.Y.Z`, because
      the comment can be edited between the two calls.
   3. The body has exactly one line that starts with `Merge commit: `. Read it without a `\r` at
      its end. The SHA is the first word after `Merge commit: `: it has 7 or more hex
      characters, and the full merge commit starts with it (compare in lower case). No such
      line, more than one, or another SHA is no proof: a run on another commit does not count,
      even when the mod files are the same.
   4. The table is the proof when it has one row for each of the 4 steps in "Steps", and the
      result of each row is `pass`. A row counts by its result, not by its note. A `fail` or
      `unsure` row, a missing step, or a table that cannot be read is no proof.

   No proof: the release waits for the owner. A query that fails follows the rule above: once
   more, then stop and report it, with no record and no `hold:` line. That stop is for Setup;
   when "Record" makes this check for a record that it reads, a query that fails twice has the
   result that "Record" gives.

   When the table is the proof, there is nothing to run: the release run ends here, with no
   "Result" and no question to publish. Write no record, change no record, and add no `hold:`
   line.
2. Write the record. The path is the release worktree `$WT_ROOT/release-X.Y.Z`. Check that it does
   not exist; a folder that exists, also an empty one, did not come from this run. If it exists,
   create nothing and run no cleanup: the run is `unsure`, mark the path `existed before`, set the
   record's state to `manual`, and post the table.
3. `git -C "$MAIN" worktree add --detach "$WT_ROOT/release-X.Y.Z" <merge commit>`, then mark the
   path `created` in the record. The main checkout is not touched.

**Steps.** Run steps 1 and 2 from the main checkout, with the path of the release worktree, so no
shell stays in a folder that cleanup deletes.

The order: do steps 1 and 2 first. Then find the CI run of step 4 and start its watch in the
background. Then do step 3. The owner is asked for step 3 only when steps 1 and 2 passed and step
4 has passed or still runs. When step 1 or 2 failed or is `unsure`, or step 4 already ended with
another result than `pass`, do not open the test session and do not ask: step 3 is `unsure`, with
that reason as its note. A CI run that is not listed yet, or whose one rerun has not ended, counts
as still running. After the owner's answer, wait for step 4 if it still runs.

| Step | Pass when |
| --- | --- |
| 1 `claude plugin validate "$WT_ROOT/release-X.Y.Z/plugins/runway"` | It exits 0 and prints `Validation passed` |
| 2 `claude plugin test "$WT_ROOT/release-X.Y.Z/plugins/runway"` | It exits 0 and no test failed |
| 3 The band in a real session. `workflow-manual` asks the owner, and so does `workflow-auto` with `--ask-band` or `--ask-merge`; with neither flag the step is `unsure`, and nothing is opened. Before the question, write `Test session: asked for` to the record ("Record" above), then run `node .claude/skills/workflow-common/open-band-session.mjs "$WT_ROOT/release-X.Y.Z/plugins/runway"` from the main checkout. The script and its settings file are workflow tools, so they come from the main checkout (a merge commit from before this script has neither); only the mod comes from the merge commit. On Windows it asks for a new terminal window (`cmd.exe /c start`) with a session of the owner's own that loads the mod from that folder, turns an installed mod of the same name off for that session (`--settings` with the file `band-session-settings.json` next to the script), and sends the fixed first prompt `Say OK.`, so the band has values and comes from the merge commit. It does not wait for that session. It prints the command to paste, which starts the same session with the same first prompt: `claude --settings '<that settings file>' --plugin-dir '<release worktree>/plugins/runway' 'Say OK.'`. Exit 0: say in the question that a window was asked for, and give the printed command for the case that no window stayed open. Exit 3 (no window, or no sign of one in time; it says why): give the printed command, for the owner to run in a terminal of their own. If it printed no command (the settings file is wrong), step 3 is `unsure`, with what it printed as the note, and the owner is not asked. A window that does not open is not a failed step. Open the session once for a release run: when the record already has `Test session: asked for` (a run that goes on from its record), run the script with `--print` before the folder, which opens nothing and prints only the command. Give the owner that command, and say in the question that a window may already be open from before, and that the command is for the case that none is. The question says what the owner does: type `/usage`, `/context` and `/cost` in that session, compare them with the band, close the session, then answer. Never read that session and never type in it | The band is one row. The `5h` and `7d` shares equal `/usage`. The `ctx` tokens and share equal `/context`. The cost equals `/cost`. The owner closes that session before cleanup. Claude cannot see the band, so it never judges this step itself. The question is: **The band matches** / **It does not match** / **Not now**. "The band matches" is `pass`. "It does not match" is `fail`, with what the owner saw as the note. "Not now" is `unsure` |
| 4 The CI run on the merge commit ("CI" in "Repo") | Find the push run: `gh run list --workflow pull-request-ci.yml --branch main --event push --commit <merge commit> --json databaseId,status,conclusion,url` (the full 40-character SHA). If none is listed yet, wait with a background `exec sleep 30` (`run_in_background`) and look again, up to 20 times. Wait for the run with a background `exec gh run watch <run id> --exit-status`, with a background `exec sleep 1800` timer that is stopped when the watch ends. A watch that still runs when its timer ends is stopped (`TaskStop`). Then read `gh run view <run id> --json status,conclusion`, because the exit code does not say why the watch ended. `success`: pass. Any other conclusion: note the `attempt` from `gh run view <run id> --json attempt`, rerun it once with `gh run rerun <run id> --failed`, wait until `attempt` is higher (as for a missing run), then watch and read it again. After the rerun, `success` is pass and `failure` is `fail` (a red CI run). Anything else (no run, a run that did not finish, another conclusion, a `gh` error) is `unsure`. The note gives the run link |

Judge each step by facts where they exist (the exit code, the run's conclusion, the owner's
answer), not only by the model's words. A step is `unsure` when the run cannot start (a missing
CLI, no login), when a permission is denied, or when Claude cannot read the fact.

**Cleanup.** On every exit, also after a failure, before the table is posted. The one exception is
a Setup that found the path there before: that run created nothing, so it runs no cleanup.

1. For a path the record marks `created` only: `git -C "$MAIN" worktree remove --force
   "$WT_ROOT/release-X.Y.Z"` (no `worktree prune`: it acts on every worktree of the repo). A
   worktree still in `git worktree list`, or a folder that is not empty, makes the run `unsure`:
   write what is left to the record, which stays `open`, and the owner removes it. An empty folder
   that the OS locks is only reported.
2. When nothing is left but such an empty folder, set the record to `closed`.

The owner can do an `unsure` step 3 later from any checkout of the merge commit, for example
`git worktree add --detach <folder> <merge commit>`.

**Table.** The table (step, `pass` / `fail` / `unsure`, a short note) is a comment on the merged PR
whose first line is `Release run vX.Y.Z`. After a blank line, the comment gives the line
`Merge commit: <full SHA>` with the commit that the run tested, before the table ("Table as proof"
in Setup step 1 needs it). Before posting, look for a comment by the owner's login
that starts with that line, in all pages:
`gh api --paginate repos/tmathura/claude-runway/issues/<pr>/comments --jq '.[] | select(.user.login == "<owner login>" and ((.body | split("\n")[0] | rtrimstr("\r")) == "Release run vX.Y.Z")) | .id'`
(the whole first line must match, so `v1.2.3` does not find `v1.2.30`)
(the `id` is the number the edit needs). If there are several, use the newest (the last id). If
there is one, edit it
(`gh api -X PATCH repos/tmathura/claude-runway/issues/comments/<id> -F body=@<file>`);
otherwise post it with `gh pr comment <pr> --body-file <file>`. Then mark it posted in the record.
If the post fails, or the comment cannot be found, keep the whole comment in the record, with its
first line and its `Merge commit:` line, so that a post by hand keeps them ("Result" says what
follows).

The table comment is also the source of the release run entry in the repo: the history export
copies the newest comment of the owner whose first line is `Release run vX.Y.Z` to
`docs/history/YYYY/MM/release-run-vX.Y.Z.md` ("History export"). It takes the comment only from
the merged PR that set version X.Y.Z, which is the PR that this section posts it on. So keep that first line exact,
and write nothing by hand in `docs/history/`.

**Result.** Write the result to the record: `failed` for a failed step (step 4 failing is a red CI
run on the merge commit), `ready` when the run allows publishing, until the publish ends
("Publishing"), `published` once the release counts as published, and `waits` for every other
outcome.

- The table is not on the PR (the post failed): do not publish. The release waits for the owner,
  who finds the table in the record and posts it.
- Every step passed, the cleanup state is `closed`, and the table is on the PR: do the tag check.
  (Cleanup that is not `closed` makes the run `unsure`.) No tag, or a tag on the merge commit: the
  run allows publishing; set the result `ready`, and the workflow that runs it decides whether to
  publish now. The answer **Not now** changes `ready` to `waits` at once, before anything else;
  the owner publishes by "Publishing" later. A failed check: do not publish, and the release
  waits for the owner. A tag that is not on the merge commit: do not publish, never move the tag,
  and the release waits for the owner.
- A step failed: do not publish. The fix is a new ticket and a new patch release (Principle V).
  Write `fix ticket: creating` to the record, then create that ticket with `workflow-ticket`. The
  draft is approved by this rule, so pass it as approved: the `bug` type label (plus `question` in
  the case at the end of this item); the title
  `Fix release run step <n> of vX.Y.Z`; the four sections of "Tickets" in `docs/development.md`,
  filled from the run table (Problem: the failed step and what it showed); the line
  `Release fix: vX.Y.Z, step <n>` (`step 4` for a red CI run); and a note that its `CHANGELOG.md`
  entry must also say what vX.Y.Z changed ("Release" in `docs/development.md`). Write its number
  to the record. If it cannot be created, or a record
  still says `creating` with no number (a crash), the record is not finished: the owner looks for
  the ticket with
  `gh issue list --state all --author @me --search '"Release fix: vX.Y.Z" in:body'`, creates it if
  there is none, and writes its number to the record. When the PR's own ticket already has a
  `Release fix:` line (a fix that failed again, maybe because of the environment), still create the
  ticket, but add the `question` label to it: no run takes it until the owner has looked, and the
  record also needs `checked by owner` ("Record").
  This rule wins over the one for a table that is not on the PR: a failed post alone does not
  retire the version, but it does not save a version whose step failed.
- A step is `unsure`: do not publish. The release waits for the owner, who does the open steps by
  hand on the merge commit, updates the table on the PR, and publishes only when every step passed.
  The owner publishes by "Publishing", which holds the `--latest=false` rule, the tag check and
  the checks after the command.
- After `gh release create`: "After publishing" in "Publishing" decides whether the release
  counts as published. The owner who publishes by hand sets `published` (also over `waits`) when
  those checks show it.

### Publishing

A merged PR that raised the mod version (`npm run check-version` on `main` prints a new `X.Y.Z`)
is a release. Publish it with the version's summary from `CHANGELOG.md` on top:

| Part | Value |
| --- | --- |
| Tag | `vX.Y.Z` on the merge commit on `main` |
| Title | `vX.Y.Z` |
| Notes | The `### X.Y.Z` entry from `plugins/runway/CHANGELOG.md`, then GitHub's generated notes ("What's Changed", "New Contributors", "Full Changelog") |

The PR that raises the version also adds its entry to `plugins/runway/CHANGELOG.md`: a `### X.Y.Z`
heading at the top of the "Runway mod" section, with a few plain bullets that say what changed
for users. The summary lives in the repo, so it survives a move away from GitHub. The full PR list
comes from `git log --oneline v<previous>..v<version>`.

```bash
# The CHANGELOG entry for X.Y.Z, without its heading:
awk -v h='### X.Y.Z' '$0==h{f=1;next} /^##/{if(f)exit} f' plugins/runway/CHANGELOG.md | sed '/^$/d' > "<scratchpad>/release-summary-X.Y.Z.md"
# Preview the generated part:
gh api repos/tmathura/claude-runway/releases/generate-notes -f tag_name=vX.Y.Z -f target_commitish=<merge commit> --jq .body
```

**Release list.** Before the tag check below, list the published releases (all pages, no drafts,
no prereleases):

```bash
gh api --paginate repos/tmathura/claude-runway/releases --jq '.[] | select(.draft | not) | select(.prerelease | not) | .tag_name'
```

Keep only tags of the form `vMAJOR.MINOR.PATCH` (numbers). When one is higher than X.Y.Z (compare
the major, then the minor, then the patch number, as numbers), add `--latest=false` to
`gh release create`, so the newer release stays the latest. Use only the output of a read that
worked: when the command fails, also after it printed some pages, try once more. When it fails again, do not publish: the release waits for the owner.

Then, just before each `gh release create`, do the tag check ("Tag check" in "Release run") again. Do
it in every mode: after any preview and any answer of the owner, also when no question is asked
(`workflow-auto` with `--ask-band` alone), and when the owner publishes by hand. Time can pass
between the run and the publish, and a tag that exists already wins over `--target`.

- No tag, or a tag on the merge commit: run the command.
- A failed check: do not publish. The release waits for the owner.
- A tag that is not on the merge commit: do not publish, never move the tag. The release waits
  for the owner.

An owner who publishes by hand also does the tag check just before the command. When that check
fails or finds a tag on another commit, the owner does not publish.

```bash
# Publish; GitHub puts the summary above the generated notes (add --latest=false when the release list asks for it):
gh release create vX.Y.Z --target <merge commit> --title "vX.Y.Z" --notes-file "<scratchpad>/release-summary-X.Y.Z.md" --generate-notes
```

**After publishing.** After `gh release create`, whether it worked or failed, read the releases
with this tag, drafts too, by the command in "Before a run, read every record" ("Record";
`gh release view` can return a draft that shares the tag), and do the tag check. Use only the
output of a read that worked: a read that fails, also after it printed some pages, is tried once
more. These checks decide, whatever the exit code of `gh release create` was. The release counts as published only
when a release with this tag is not a draft (a `false` line) and the tag check shows its tag on
the merge commit: then set the result to `published`. If not (the read fails twice, the tag check
fails, only drafts, no release, no tag, or a tag that is not on the merge commit), it waits for
the owner, with what you found. A resumed record ("Record") uses the same checks.

**Waits.** Each wait in "Publishing" (the release list that fails twice, the tag check that does
not allow publishing, and "After publishing" that does not show the release published): the
session that does this release run sets the result of its own record to `waits`, with what it
found. Only the record of its run, which names this PR and this merge commit, and only when its
result is not set yet or is `ready` (never over `failed` or `published`). Nobody else sets
`waits` here.

Known issues go in tickets and the README, not in the release notes.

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
Review round (`code-review`, Codex, Copilot): <n> rounds, last result <result per reviewer>. Rejected findings: <reviewer: finding: reason>.
PR review: <n> rounds, <state> (per reviewer). Rejected findings: <reviewer: finding: reason>.

## State
Where the work stands, and what is left open: a finding left for its own ticket, a known limit,
the next useful step. "Nothing is left open." if that is so.

Closes #<n>
```

The squash commit on `main` is this body ("Merge style" in "Repo"), and the history entry of the
ticket points to its sections ("History export"). So the body is the one record of the ticket:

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
  the direct edits in "PR review loop", because the text becomes a commit that cannot be removed
  without rewriting `main`. Do both checks on the body file ("Sensitive text" in "History
  export"). A find stops the create or edit: replace the value with `[removed: <kind>]`, check
  again, and tell the owner the kind and the place, never the value.

## History export

The repo keeps its own history in `docs/history/` and `docs/decisions/`. What each file is, and
who writes it, is in "History" in the repo's `docs/development.md`. This section is the last
step of a ticket: the export PR. It is the one case in which a ticket has a second branch and
PR, and the constitution names its limits ("Development workflow").

**When.** After the ticket's PR is merged and its cleanup is done (`workflow-manual` Step 9,
points 4 to 6), and after its release run and its release if it is a release, whatever the result
of that run. A release that waits for the owner, or a failed release run, still gets its export,
so that the run table reaches the repo; the entry then says "not released", and a later export
refreshes it. Run every command from the main checkout unless a step names the export worktree.

**Rules.**

- The branch, the worktree, the commit subject and the PR title are in "Naming". They carry the
  ticket's own issue number.
- The export PR holds only files that `npm run history -- export` wrote. Never edit a file in
  the export worktree by hand. A fix to the command, or to a page it builds, is a hand-written
  change: it needs its own ticket.
- It has no plan, no blind plan and no Codex and Copilot rounds. CI must pass, and the bot
  reviewers still review it ("PR review loop"). The PR body says which loops did not run and
  why, as the constitution asks.
- The merge answer of the ticket covers it ("Commit and push rules"). Do not ask again.
- An export PR is not exported itself; the command leaves it out. Its record is its squash commit.
- The command reads all items each time, so a ticket whose export failed, or that was merged by
  hand, is picked up by the next export.
- If the export PR cannot be made or merged, the ticket is still done. Report it.
- The files of an export do not count toward the 3-file limit of `workflow-manual` Step 4.

**The export record.** Each export keeps a record in the session's own scratchpad,
`<scratchpad>/export-<n>.md`. The scratchpad belongs to one session and survives a summary of
the conversation, so no other session can read or claim it. With the record, a session can find
its own export again after a summary ("Resume after a summary"). The record holds:

- the ticket `#<n>`, and `state: open` or `state: closed`;
- `worktree: created` and `base: <full SHA>`, the commit the branch started from;
- `commits:` the full SHA of each commit this run made on `export/<n>-history` (steps 6, 10
  and 11), written right after the commit. If it cannot be written, do not push: the export
  failed;
- `pr: <number>` once step 8 opened the PR, and `merge commit: <full SHA>` once step 11 saw
  `MERGED`;
- `failed: <reason>` once the export failed, before its cleanup starts. On exit 4 it is
  `secret (exit 4)`. For a find of step 9 it is `secret (<kind>)` or `private detail`. Never
  write a value or a place in the record;
- `merged find: <the text of failed:, or hold file>`, when the PR turned out to be merged
  although the export had found a secret or a private detail, or a hold file exists (the first
  case of the resume). It is a note next to `merge commit:`, never an outcome. Once written it
  is never changed, and it stays in the closed record;
- `no export needed`, when step 4 found nothing, or `restarted`, when a resume started the
  export again.

Step 1 writes the record, with `state: open`, and replaces an earlier closed record of the same
ticket. Each write puts the whole record in a new file in the scratchpad, then renames it over
the old one, so a write that fails leaves the old record whole. Any other record write that
fails is reported, and the step goes on (its cleanup, pull and checks still run); the record
stays as it was, and a resume reads the state from git and GitHub. The steps below name the
writes that work otherwise.

The record gets `state: closed` when the export ends and every piece of this run is removed: at
the end of step 12 (after its pull and its CI check, whatever their result: the after-merge rules
handle those; only when the record has `merge commit:`), of "no export needed" (step 4) and of "A failed export". The write that sets
`state: closed` also writes the outcome (`merge commit:`, `no export needed` or `failed:`) when
an earlier write missed it. When that write fails, the record stays open.

A record that is lost or cannot be read leaves the export as it is: the next run sees another
run's branch, leaves it and reports it, and the owner removes it.

**Removing this run's pieces.** Step 4, step 12, a resume and "A failed export" remove the export
worktree and branch this way:

1. Leave the export worktree with `ExitWorktree` (`keep`) when the session is in it.
2. Remove only this run's pieces: those that a command of this run created, and, after a resume,
   those that point 3 of the resume found to be this run's. A piece that is not this run's is
   left as it is and reported. Skip a piece that is already gone. Below, a local piece is
   "left" only when it is there and is this run's.
3. Remove the worktree and the local branch in one Bash call, and in the same call remove
   `worktree: created` from the record, so that no summary falls between them and a stale
   record can never point at a worktree that another run made later at the same path. When no
   worktree of this run is left, leave out the first command. When no local branch of this run
   is left, also when the branch is there but failed the check of the resume, leave out the
   second. When neither is left, run only the record write:

   ```bash
   git -C "$MAIN" worktree remove --force "$WT_ROOT/export-<n>-history" && git -C "$MAIN" branch -D "export/<n>-history" && <remove worktree: created from the record>
   ```

   Step 4, a resume and "A failed export" use `--force`: the files are all generated, so
   nothing is lost. Step 12 leaves out `--force`, as the "Cleanup" of `workflow-branch` does:
   after a merge the worktree is clean, and a worktree that is not clean is a piece left. (After
   a resume, the first case has removed the local pieces with `--force` already.) The PR and
   the remote branch are in "A failed export".
4. When a command fails (a removal, a PR comment or close, a remote delete), read the state
   again: a piece that is gone, or a PR that is `CLOSED`, counts as done. In "A failed
   export" only, when this run's PR is now `MERGED`, stop the cleanup and go on as the first
   case of the resume says. Remove
   `worktree: created` only when neither a worktree nor a local branch of this run is left;
   when that is so and the line is still in the record, run the record write of point 3
   again. While the line is there, the local pieces do not count as done. A remote branch whose
   SHA, or an `OPEN` PR whose head, is no longer in `commits:` is not this run's any more:
   leave it and report it. Otherwise
   try once more.
   If it fails again, leave that piece, go on with the others, keep `state: open`, and report
   what is left.
5. An empty folder that the OS locks after `git worktree remove` counts as removed: report it as
   a leftover folder. But the fourth and fifth cases of the resume make the worktree again at
   that path. When an empty folder is still at `$WT_ROOT/export-<n>-history` after the removal
   and no worktree uses it (also one left by an earlier try), they stop the resume, keep
   `state: open`, and report the folder. A worktree or a folder with files that is not this
   run's is left to those cases.

**Resume after a summary.** After a summary of the conversation, read this session's export
records. A record with `state: open` is this session's own export: finish it before anything
else (`workflow-auto`: in the order of the lines in its report). First leave the export worktree with `ExitWorktree` (`keep`) when the session is in it: no
case goes on in the old worktree. When the record's `failed:` names a secret or a private
detail, or `$WT_ROOT/history-hold.md` exists, tell the owner first from the local files (the
record, the `--finds` file, the hold file), as the third case below says, so that a query that
fails later cannot hold the notice back. Add the PR link and the review comment when point 1
finds them. When the record has `merged find:`, give the notice of the first case below at this
point instead, with the PR and the merge commit from the record, for the same reason. In the
fourth and fifth cases below, a record write that fails stops the resume: report it. In the
other cases, it is reported and the case goes on.

When the record has neither `commits:` nor `pr:`, and it has `no export needed` or `failed:` or
`$WT_ROOT/history-hold.md` exists, nothing of this run was pushed: skip points 1 and 2, find
only the local pieces in point 3, and go on with the second or the third case, so that a
network error cannot block the local cleanup.

1. Run `git -C "$MAIN" fetch origin`. Read the remote branch with
   `git -C "$MAIN" ls-remote origin "refs/heads/export/<n>-history"`, and use only the line whose
   second column is exactly `refs/heads/export/<n>-history`. Read the PRs with
   `gh pr list --head "export/<n>-history" --state all --limit 100 --json number,state,headRefOid,isCrossRepository,mergeCommit`.
   Each command that fails is tried once more. A second failure stops the resume: change
   nothing, keep the record open, and report it. A list of 100 PRs may be cut off: it stops the
   resume in the same way. One exception, here and in "A failed export": when the failure is a
   secret or a private detail (`failed:` or this run says so, or `$WT_ROOT/history-hold.md`
   exists), a `git fetch` or an `ls-remote` that fails twice does not stop
   the close of the PR, because the read of the PR alone shows that it is this run's. A PR list
   that fails or is cut off does not stop it either when the record has `pr:`: read that PR with
   the `gh pr view` of point 3. Close it
   as "A failed export" says, leave the remote branch, and keep `state: open`.
2. Leave out each PR from a fork (`isCrossRepository` true): it is never this run's. Report
   each one.
3. Find this run's pieces. Decide all of them before you remove any. Compare full SHAs.
   - The worktree: the record has `worktree: created`, and
     `git -C "$MAIN" worktree list --porcelain` shows `$WT_ROOT/export-<n>-history` (on
     Windows, git prints `C:/...` where Git Bash has `/c/...`: the same folder) on the branch `export/<n>-history`, with a HEAD that is `base:` or in `commits:`.
   - The local branch: the record has `worktree: created` and the branch tip is `base:` or in
     `commits:`. Read the tip with
     `git -C "$MAIN" for-each-ref --format='%(objectname) %(refname)' "refs/heads/export/<n>-history"`,
     and use only the line whose second column is exactly `refs/heads/export/<n>-history`.
     Exit 0 with no such line means that the branch is gone.
   - A local `git` read that fails (here, or in point 4 of "Removing this run's pieces") does
     not show that a piece is gone or is another run's. Try it once more. After a second
     failure, leave the local pieces, keep `worktree: created`, `base:` and `state: open`,
     and report it. Only the first and the third cases below, and "A failed export", then go on,
     with the PR and the remote branch. The other cases stop the resume.
   - The remote branch: its SHA is in `commits:`.
   - The PR: the record's `pr:`. When the list does not hold it, read it with
     `gh pr view <pr> --json number,state,headRefOid,isCrossRepository,mergeCommit`, with one
     retry as in point 1. With no `pr:`, it is the one PR whose `headRefOid` is in `commits:`:
     write it to `pr:`. More than one such PR stops the resume, as a failed query does. Either
     way, the PR is this run's only when it is not from a fork and its `headRefOid` is in
     `commits:`. Otherwise leave it as it is and report it.
   - When the PR and the remote branch are both this run's and the PR is `OPEN`, but its head is
     not the remote SHA (GitHub can show the old head for a moment after a push), read both once
     more. When they still differ, stop the resume, as a failed query does. Skip this point when
     the second or the third case below holds, and in "A failed export": then nothing goes on
     from the pushed branch, and a PR with a secret must not stay open.

   A worktree or branch that fails these checks is not this run's, even at the same path or
   name (the owner may have removed this run's pieces, and another run made new ones): leave it
   and report it. That also holds for this run's own commit whose SHA a summary kept out of
   `commits:`; the owner removes it.
4. Go on with the first case that fits:
   1. This run's PR is `MERGED`: the export did not fail, so `merge commit:` is its outcome.
      In one record write, write `merge commit:`, keep a `merged find:` that is there already,
      and otherwise replace `failed:`: by
      `merged find:` with the same text, when it names a secret or a private detail (so
      `secret (exit 4)` stays apart from a find of step 9); by
      `merged find: hold file`, when it names neither and `$WT_ROOT/history-hold.md` exists; by
      nothing for any other reason. When the record now has `merged find:` (also from an earlier
      resume), tell the owner at once, in chat and with a notification if the session can send
      one, with the PR, and with the kind and the place from the sources that
      the third case names (the `--finds` file, the review comment or the hold file). Never
      give the value, and post nothing about it on GitHub. For a find of step 9, say that
      the merged commit holds it. For the hold file alone, say that the merged commit may hold
      it, because another export may have found it. For exit 4, say that the secret is public on
      GitHub, and that the stopped export wrote no file; do not say that `main` is free of it,
      because a copy that was kept before can hold it. `workflow-auto` stops the run early after
      step 12. Then remove this run's local pieces with `--force` (a summary can fall in the
      middle of a step, so they are not trusted), and go on at step 12.
   2. The record says `no export needed`: remove this run's local pieces and close the record;
      do not start again.
   3. The record has `failed:`, or `$WT_ROOT/history-hold.md` exists (then write
      `failed: secret (<kind from the hold file>)` when the record has no `failed:`): "A failed
      export". For a secret or a private detail, tell the owner again, as "Sensitive text" says.
      For exit 4, the kind and the place are in the `--finds` file; when it is missing, say that
      exit 4 found a secret and that its kind and place are in the export's output. For a find of
      step 9, give the PR link and the review comment. With no PR or no such comment: for a
      secret, give the date and the kind from the hold file; for a private detail, say that
      step 9 found one and added the word to the terms file.
   4. The remote branch is there and is this run's (point 3), and one of these two is also true:
      there is an `OPEN` PR of this run whose head is the remote SHA; or there is no PR of this
      run and no `OPEN` PR of another run. The export goes on from what was pushed. First remove this run's local pieces: a summary can fall in the middle of
      a step, so they are not trusted. If a piece is left, stop the resume. Remove
      `worktree: created` and `base:` from the record. Then make a new worktree from the remote
      SHA that point 1 read (the full SHA, not the ref, which a fetch in another checkout can
      move). In the same Bash call, write the record, as step 1 does, and then set the upstream
      (the plain push of step 11 needs it). The write comes first, so that the record still
      names the new pieces when the upstream fails:

      ```bash
      git -C "$MAIN" worktree add --no-track -b "export/<n>-history" "$WT_ROOT/export-<n>-history" <remote SHA> && <write worktree: created and base: <remote SHA>> && git -C "$WT_ROOT/export-<n>-history" branch --set-upstream-to="origin/export/<n>-history"
      ```

      If `git worktree add` fails (a folder or a branch that is not this run's, a commit that
      the fetch did not bring, or a disk error), stop the resume: keep the record open, leave
      the PR and the remote branch, and report what is in the way. If `git worktree add`
      worked but the write or the upstream fails, remove the worktree and the branch that the
      command just made, and stop the resume in the same way. Then do step 2, and go on at
      step 9 with an open PR, or at step 8 with none.
   5. There is no PR and no remote branch of this run, no remote branch at all, and no `OPEN`
      PR of another run: nothing was pushed. Remove this run's local pieces. If a piece is left,
      stop the resume. Write `restarted` and `state: closed` in the record, then start again at
      step 1, which writes a new record. Steps 1 to 7 are all local, so this is the same as
      going on.
   6. Any other case: "A failed export". A PR or a branch that is not this run's is not changed
      and is reported, as step 1 does for another run's branch.

**Steps.**

1. **Make the worktree.** If the file `$WT_ROOT/history-hold.md` exists, make no export: a
   secret that no pattern finds is still on GitHub ("Sensitive text"), and each export would
   copy it. Report the hold, and leave the export for a run after the owner deleted the file.
   Otherwise run `git -C "$MAIN" fetch origin`. Then look at the remote first:
   when `git -C "$MAIN" ls-remote --heads origin "export/<n>-history"` prints a line, the
   branch belongs to another run. Create nothing, delete nothing, report it, and leave the
   export for the next run. When the fetch or `ls-remote` fails, create nothing, write no
   record, and report a failed export. Only when `ls-remote` ends with exit 0 and prints
   nothing, write the export record with
   `state: open` ("The export record"); if it cannot be written, create nothing and report a
   failed export. Read the full SHA of `origin/main` once, with
   `git -C "$MAIN" rev-parse origin/main`: a fetch in another checkout can move the ref, so the
   worktree and `base:` both use that SHA. Then make the worktree, and write `worktree: created`
   and `base:` in the same Bash call, so that no summary falls between them:

   ```bash
   git -C "$MAIN" worktree add --no-track -b "export/<n>-history" "$WT_ROOT/export-<n>-history" <base SHA> && <write worktree: created and base: <base SHA>>
   ```

   `git worktree add` fails when the folder or the local branch exists. Then they belong to
   another run too: create nothing, delete nothing, write
   `failed: the folder or the branch is another run's` and `state: closed`, report it, and
   leave the export for the next run. When only the write after it fails, the export failed:
   remove the worktree and the branch that the command just made ("Removing this run's
   pieces"), then write `failed:` and `state: closed` when no piece is left.
2. **Install and enter:** `npm ci --include=dev --prefix "<worktree path>"`, then enter the
   worktree ("Worktrees").
3. **Export:**

   ```bash
   npm run history -- export --finds "<scratchpad>/export-finds-<n>.json"
   ```

   Add `--terms "$WT_ROOT/history-terms.txt"` and
   `--acknowledged "$WT_ROOT/history-acknowledged.json"` for each of the two files that exists
   ("Sensitive text", below). Handle the exit code:
   - 0: go on. If it wrote the `--finds` file, see "Sensitive text".
   - 4: a secret is public on GitHub, and no history file was written. Write
     `failed: secret (exit 4)` in the record, and stop the export: see "Sensitive text".
   - any other code: the export failed (below).
4. **Look at the result.** `git status --porcelain`: when it is empty, there is nothing to
   export. Write `no export needed` in the record, remove the worktree and the branch
   ("Removing this run's pieces"), and report "no export needed". When a path outside
   `docs/history/` and `docs/decisions/README.md` changed, the export failed.
5. **Test.** Run the commands from "Commands". A failure is a failed export; it is not fixed
   here.
6. **Commit** with `workflow-commit`, the description `Export the history of #<n>` and the file
   list `docs/history` and `docs/decisions/README.md`. Write its SHA to `commits:` in the
   record before the push, as for each later commit of steps 10 and 11.
7. **Push,** the first time, with a command that creates the remote branch only when the remote
   has none. Git then creates the branch or rejects the push in one step, so the push can never
   overwrite a branch of another run:

   ```bash
   git push --force-with-lease=refs/heads/export/<n>-history: -u origin HEAD
   ```

   A rejected push is a failed export, and the remote branch is not this run's.
8. **Open the PR** with `workflow-pr`. It writes the export PR body (below). Write its number
   to `pr:` in the record.
9. **Run the PR review loop** ("PR review loop"), with these changes:
   - A finding on copied text (a raw copy under `docs/history/github/`, the table in a release
     run entry) is rejected by rule, with the reason "the text is a copy of GitHub". One kind
     of finding is never rejected this way: a finding that the copied text holds a secret or a
     private detail. Check it. When it is true, the export failed (below): nothing of it may
     merge. "Sensitive text" wins over the failure rule for what is posted: the comment that
     closes the PR says only "The export is stopped. The owner is told why.", and no reply or
     comment names the find, its kind or its place. Do these points first, then write
     `failed:` in the record, and only then run "A failed export", so that a summary cannot
     lose them:
     - a private detail: tell the owner, and add the word to `$WT_ROOT/history-terms.txt`, so
       that the next export replaces it;
     - a secret (the patterns did not find it, or the export would have stopped): each later
       export would copy it again, with exit 0. So first write the file
       `$WT_ROOT/history-hold.md` with the date and the kind of the find (never its value or
       its place); step 1 makes no export while that file exists. Then handle the secret as
       "On exit 4" in "Sensitive text" says. The owner deletes the file when the text is gone
       from GitHub.
   - A finding on the command, or on a page or entry header that it builds, is checked as usual.
     When it is confirmed, the fix is a hand-written change. The export failed; create the ticket
     for the fix with `workflow-ticket`, and name it in the report.
   - Steps 4 and 5 of the loop (the Codex and Copilot round, `code-review`) do not run, because
     no file is changed by hand.
   - A reviewer that the loop marks not available (Copilot after two dropped requests) is named
     in the PR body and does not fail the export. A poll that times out twice fails the export.
     It never starts the "Not done" steps of `workflow-auto` for the ticket, which is merged.
10. **Prove that the branch holds only generated changes,** just before the merge:

    ```bash
    npm run history -- export --finds "<scratchpad>/export-finds-<n>.json" --export-base origin/main
    ```

    with the same `--terms` and `--acknowledged` options as in step 3. It must end with exit 0,
    and `git status --porcelain` must then be empty. If GitHub changed in the meantime, the
    status is not empty: do steps 5 to 9 again for the new files. Exit 4 and the `--finds` file
    are handled as in step 3 (exit 4 writes `failed: secret (exit 4)` first). Exit 5, or any
    other code, is a failed export.
11. **Merge** by the readiness checks and the merge points 1 to 3 of `workflow-manual` Step 9,
    with no question. When the branch is behind `main` or conflicts with it: run
    `git fetch origin` (the fetch of step 1 can be old by now), merge `origin/main`
    (`git merge --no-commit --no-ff origin/main`), take `main`'s side for each conflicted file
    (`git checkout --theirs -- <file>`; for a file that `main` deleted, `git rm -- <file>`), run
    the export again (step 3), and stage its result with
    `git add -- docs/history docs/decisions/README.md`, which also stages the files that the
    export deleted and marks each conflict as resolved. Then run the commands, commit with
    `git commit -F <file>` (the description `Merge origin/main`, as `workflow-commit` writes
    it), push, and do steps 9 and 10 again on the new head.
12. **Clean up:** write `merge commit:` in the record if it is not there (the full SHA from
    `gh pr view <pr> --json mergeCommit --jq .mergeCommit.oid`; when it fails twice or prints
    nothing, go on, but keep `state: open` and report it), remove the export
    worktree and branch ("Removing this run's pieces"). Read the remote branch with
    `git -C "$MAIN" ls-remote origin "refs/heads/export/<n>-history"` (only the line whose
    second column is exactly that ref). When it is still there (a merge whose branch delete
    failed) and is this run's (its SHA is in `commits:`), delete it with
    `git push origin --delete "export/<n>-history"`, but only when no `OPEN` PR of this repo is
    left on it (read the PRs as point 1 of the resume does), as "A failed export" says. A read
    or a delete that fails follows point 4 of "Removing this run's pieces": on a second failure,
    report that the remote branch could not be checked, and keep `state: open`. Run
    `git -C "$MAIN" fetch --prune` and `git -C "$MAIN" pull --ff-only origin main`. Do the pull and the next check also when a piece
    is left. Check that the CI run on `main` for the export's merge commit ended with `success`,
    as step 4 of the release run does, with its one rerun. Then write `state: closed` when no
    piece is left and the record has `merge commit:`.

From the merge on, the export PR is a merged change like any other. A failed pull or a red CI
run on `main` follows the after-merge rules of `workflow-manual` and `workflow-auto`, not the
failure rule below.

**A failed export** (any step before the merge). Write `failed:` in the record, and leave the
export worktree with `ExitWorktree` (`keep`) when the session is in it. When the record has
`commits:` or `pr:`, read the remote branch and the PRs as points 1 to 3 of "Resume after a
summary" say, with the same rules for a query that fails. With neither, nothing was pushed:
skip those queries, so that a network error cannot block the local cleanup. When they show
that this run's PR is `MERGED` (a merge whose answer was lost), the export did not fail: go on
as the first case of the resume says, with its owner notice. Otherwise remove only this run's
pieces. The commit SHAs decide, not whether a push or `gh pr create` said it
succeeded, so a reply that was lost cannot leave this run's branch or PR behind:

- the worktree and the local branch: "Removing this run's pieces";
- the PR, only an `OPEN` PR of this run: comment the reason, then `gh pr close <pr>`, with no
  `--delete-branch`. Close it only after the comment was posted: when the comment fails twice,
  leave the PR open and keep `state: open`, so that a resume posts it. The comment starts
  with "The export is stopped.", and no other comment of the run starts so. Before each try, and
  after a try that failed, read the PR's comments: one from the logged-in account with that start
  counts as posted, so do not post it again. A read that fails counts as not posted. On exit 4
  (`failed: secret (exit 4)`), close the PR with no comment, also when the hold file exists:
  "On exit 4" posts nothing on GitHub. Otherwise, when the failure is a secret or a private
  detail of step 9 (`failed:` says so, or `$WT_ROOT/history-hold.md` exists), the comment is
  only "The export is stopped. The owner is told why.", as step 9 says. What this run knows of
  the failure counts too, not only the record, because the write of `failed:` can fail. For
  such a find, close the PR also when the comment fails twice, and report that the comment is
  missing: a PR with a secret must not stay open;
- the remote branch, only when it is this run's and no `OPEN` PR of this repo is left on it,
  because GitHub closes a PR whose branch is deleted. Read both again right before the delete,
  because the steps above take time: `git push origin --delete "export/<n>-history"`. A branch that only another `OPEN` PR (not
  this run's) keeps is left and reported, and does not count as a piece left.

A failed command is handled as point 4 of "Removing this run's pieces" says. What is not this
run's is left alone and reported. Write `state: closed` when no piece of this run is left.
Report the failure and its reason
(`workflow-manual`: the Step 9 report; `workflow-auto`: "For you"). The ticket stays done, and
the next export makes the files again.

**The export PR body.** `workflow-pr` writes it in this shape, with no other section:

```markdown
## Problem
The history of #<n> and of each item that changed since the last export is only on GitHub.

## Change
The files that `npm run history -- export` wrote: <counts: raw copies, entries, release run
entries>, and the pages it builds. No file was changed by hand.

## Testing
The commands that ran with their results. `npm run history -- export --export-base origin/main`
ended with exit 0 and changed nothing. Sensitive text: <count of new finds by kind, "reported to
the owner">, or "no new finds".

## Review rounds
This is an export PR. It holds only files that a command wrote, so it has no plan, no blind
plan and no Codex and Copilot rounds (constitution, "Development workflow").
PR review: <n> rounds, <state> (per reviewer). Rejected findings: <reviewer: finding: reason>.

Refs #<n>
```

It has `Refs #<n>`, not `Closes`: the issue is closed already.

**Sensitive text.** The repo is public and git keeps each commit for good. So no secret and no
private detail may reach a commit: not in a raw copy, an entry, a decision record, a built page
or a PR body. What counts as a secret and as a private detail is in the constitution and in
"History" in `docs/development.md`.

- **Two checks, before each commit and each PR body.** The pattern check:
  `npm run history -- scan <file>...` (exit 1 on a find; it prints the kind, the file and the
  line, never the value). Add `--terms "$WT_ROOT/history-terms.txt"` when that file exists. And a
  read of the text, because a plain password matches no pattern. `npm run history -- check` runs
  the pattern check on all of `docs/history/` and `docs/decisions/`, and `npm test` runs `check`.
- **Never print a found value:** not in chat, a commit message, a PR, an issue or a log. Say
  only its kind and where it is.
- **In an export,** the command checks the text before it writes. A private detail is replaced
  by `[removed: <kind>]` and the export goes on. A secret that is not acknowledged stops the
  export with exit 4, before any history file is written, because it is already public on
  GitHub: removing the text does not make it safe. A find in a kept copy (an item that GitHub
  no longer has) is handled the same way; its place is the file, and its secret is public in
  the history of `main`.
- **`--finds`** names a file outside the repo. The command writes there each find that is new:
  its kind, its place on GitHub and the SHA-256 of its value, never the value.
- **Tell the owner about every new find,** with its kind and exact place, in chat. The PR and
  the issue get only the count by kind and the words "reported to the owner", because the place
  would point to a value that may still work. Do not edit or delete the issue, PR or comment that
  holds a find; the owner decides that.
- **`$WT_ROOT/history-acknowledged.json`** is the list of the finds that the owner was told
  about (the same form as the `--finds` file; git ignores the folder). After you told the owner,
  add the new finds of a private detail to it. Add a secret only after the owner answered that
  it is revoked. A find is acknowledged only when its kind, its place and its SHA-256 are all in
  the list, so a new value in the same place is a new find.
- **On exit 4:** stop, and tell the owner at once, in chat and with a notification if the
  session can send one. Post nothing about it on GitHub. For the export step of a merged ticket:
  remove the export worktree and branch (the failure rule), the ticket stays done, and
  `workflow-auto` stops the run early. Go on only after the owner answers.
- **`$WT_ROOT/history-terms.txt`** is a list of private words on this machine, one on each line:
  a user name, a machine name, an employer, a customer, another project. The repo cannot hold
  this list. The export replaces each word with `[removed: private term]`, and `scan` and `check`
  find it. Add a word that only a read found, so that a later export cannot bring it back. A
  machine without the list copies the word again, so say in the report that the lasting fix is
  an edit of the text on GitHub, which is the owner's step.
