---
name: workflow-manual
description: Run the claude-runway ticket workflow end to end (blind plans and plan, GitHub issue, worktree branch, implement, test, commit, one review round of code-review, Codex and Copilot, PR, PR review loop, merge). Asks only for the planning mode, to approve the plan and issue, before merging the PR into main, and before publishing a version's GitHub release; everything in between runs without asking unless something needs a decision. Use to start new work or resume a ticket in claude-runway.
argument-hint: "[issue number to resume or start from | new]"
---

# workflow: manual

First read the repo's `.claude/skills/workflow-common/REFERENCE.md`. Its "Reading these files" says
when to read it again, and which other file each step needs. They hold the repo facts, the names, the
commands and the loop rules. This file does not repeat them.

## When to ask the user

Always ask:

1. Which planning mode to use (Step 1, or the start of Step 4 for an existing issue).
2. To approve the plan, and to create the issue as drafted (Step 1).
3. Whether to merge the PR into `main` (Step 9). Never merge without this answer.
4. Whether to publish the GitHub release, when the PR raised the mod version (Step 9).
5. Whether the band matches `/usage`, `/context` and `/cost`, in step 3 of the release run
   (Step 9). Claude cannot see the band, so only the owner can answer.

Also stop and ask when:

- no ticket id was given and no task was described;
- more than 3 hand-written files must change (Step 4);
- a test failure needs a test changed that the issue does not name as changed on purpose, is an
  environment problem, or still fails after 3 fixes (Step 5);
- a review finding is unclear, or the blind plans differ in a way that needs a decision;
- a loop reaches its round limit;
- a review round changed no requirement and no contract: whether to end the loop (`REVIEW-LOOP.md`
  "No requirement or contract change");
- in a review that end condition 3 covers (`REVIEW-LOOP.md`), a fix changes a test that is on
  `main`, and the issue does not name that test as changed on purpose;
- untracked files appear that this ticket did not create;
- a step skill fails;
- a sensitive-text check finds a secret that is already public (`SENSITIVE-TEXT.md`):
  stop, and tell the owner at once.

Do everything else without asking: the branch, tests, review, commits, the Codex and Copilot loop, applying
confirmed findings, push, PR, the PR review loop, cleanup after the merge, and the export PR of
the ticket with its merge (`EXPORT.md`).

At each step, print one status line, for example "Step 7: round 1 found nothing; opening the PR."

Do not end the turn between steps. Do not write "continue?" in chat. End the turn only for one of the
questions above, for a background wait (say in one line what you are waiting for), or at the end of
the run. If the user says to stop at a step, ask at that step.

When `workflow-auto` runs this skill, the answers in `workflow-auto` replace these questions, and
the turn does not end to ask. With `--ask-merge`, the merge, release and band reading questions (3, 4 and 5 above) are still
asked. With `--ask-band` and no `--ask-merge`, only the band reading (5) is still asked.
Step 9's readiness checks and `--match-head-commit` still apply.

## Input

`$ARGUMENTS` is a ticket id (`12` or `#12`), or empty, or `new`.

- **A ticket id with a branch:** resume it (see below).
- **A ticket id with no branch:** read the issue with `gh issue view <n>`, assign it with
  `gh issue edit <n> -R tmathura/claude-runway --add-assignee @me`. Classify it with
  REFERENCE.md "Planning mode". Before the branch, check the issue against "Tickets" in the repo's
  `docs/development.md`. If it does not match, fix it with `gh issue edit`: the title, the
  sections (keep the author's text), and exactly one type label (remove any other type label).
  If the planning in Step 4 shows that the type label is wrong, fix it then. Then start at Step 2. At the start of Step 4,
  ask which planning mode to use, with the one the rule picks marked (Recommended): **Bug triage**
  / **Spec flow** if it touches the mod, otherwise **Claude plan mode**. Plan once, in the
  worktree, with the issue text. With Spec Kit, the folder has the issue number from the start
  (`slug=NNN-<slug>` or `SPECIFY_FEATURE_DIRECTORY=.specify/specs/NNN-<name>`), and you add its `Bug notes:` or
  `Spec:` line to the issue (REFERENCE.md "Planning mode"). Run the blind plan, write the
  Constitution Check, and run the Codex and Copilot loop on the merged plan, as in Step 1, before the
  code. When the issue has a `## Plan comparison` already, Step 4 says what is left of this.
- **Empty or `new`:** start at Step 1. If no task was described, ask: **Describe and plan
  (Recommended)** / **Give an issue number** / **Abort**.

## Resume

First check the issue against "Tickets" and fix it, as for a ticket id with no branch (see "Input").
Keep the text of its scope lines and its folder line; only move them if needed, so that the folder
line is the last line and the scope lines are above it. A fix does not rename the branch or the
planning folder.

1. Find the branch: `git -C "$MAIN" branch --list "feature/<n>-*" "bugfix/<n>-*"`,
   `git -C "$MAIN" ls-remote --heads origin "feature/<n>-*" "bugfix/<n>-*"` (a branch pushed from
   another checkout is only there) and
   `git -C "$MAIN" worktree list --porcelain`.
2. Enter its worktree (see "Worktrees" in REFERENCE.md). If it has no worktree, invoke
   `workflow-branch` to add one.
3. Find where the run stopped from `git status`, `git log origin/main..HEAD` and
   `gh pr view --json number,state,url,reviewDecision,isDraft`. Having no PR is fine. Do not open
   an ended review loop again ("Resume" under "No requirement or contract change" in
   `REVIEW-LOOP.md`, read after point 4 when the worktree does not have that file).
   When `git status` lists the planning folder's `review.html`, and it was not written by hand ("Spec
   review page" in REFERENCE.md says how to tell), a page step was cut off. Put the page back first:
   `git restore --staged --worktree -- <file>` when `HEAD` has it, or else
   `git rm -qf --cached --ignore-unmatch -- <file>` and `rm -f -- <file>`. The next page step builds it
   when it is needed.
4. If the worktree has no `.claude/skills/workflow-common/REFERENCE.md` (its branch was made
   before the workflow skills were in the repo under these names), or has no `REVIEW-LOOP.md` next
   to it (its branch was made before the reference was split), bring them in before anything else:
   - `git status --porcelain` must be empty. If not, stop and ask.
   - Run `git fetch origin`, then `git merge origin/main`. If the merge stops on a conflict, run
     `git merge --abort`, then stop and report.
   - Check that both files now exist. If not, stop and report.
5. Say in one line where you resume, for example "Resuming #12 at Step 7: 2 commits, no PR yet."
   Then go on from that step. If the work touches the mod and has no planning notes, stop and ask
   (REFERENCE.md "Planning mode").

## Step 0. Track the steps

Track the steps of this run with the session's todo tool, or print a checklist if it has none.

## Step 1. Plan and ticket

Ask which planning mode to use. Mark the mode that REFERENCE.md "Planning mode" picks as
(Recommended), and give the reason in one line. For a change that touches the mod, offer only the
two Spec Kit modes.

Pull `main` in the main checkout (`git -C "$MAIN" pull --ff-only origin main`; if it fails, stop
and report). Then start the blind plan (REFERENCE.md) with the task description, and plan in the
chosen mode while it runs; REFERENCE.md says what you may write in the checkout before it ends.
Before you show the plan, write the comparison and merge what you take into the plan (Spec Kit files
by hand). Show the comparison with the plan for approval.

- **Claude plan mode**: once the blind plan has started, `EnterPlanMode`, read the code, write the
  plan, then `ExitPlanMode` for approval.
- **Spec Kit spec flow**: offer it only when REFERENCE.md "Spec Kit" allows it. Run the skills in
  the main checkout, as REFERENCE.md "Planning mode" says. The spec files stay untracked;
  `workflow-branch` moves them into the worktree.
- **Spec Kit bug triage**: offer it for a bug, when `BUG-TRIAGE.md` allows it. Check the
  slug, then run `/speckit-bug-assess "<symptom>" slug=<slug>` in the main checkout. Write
  a Constitution Check at the end of `assessment.md`. The approved plan is `assessment.md` with that
  check.
  The notes stay untracked; `workflow-branch` moves them into the worktree.

Run the Codex and Copilot loop on the approved plan (`REVIEW-LOOP.md`). Before each round, read
REFERENCE.md "Checking review findings". A bug triage plan goes in a
prompt file, as a plan-mode plan does. Apply confirmed findings to the plan. Correct Spec Kit files
by hand. When the loop ends, add the `Plan review:` line (REFERENCE.md "Blind plan", point 5).

Draft the ticket from the plan: its title, body and one type label, as "Tickets" in the repo's
`docs/development.md` says, with the `## Plan comparison` section. Pass the type label to
`workflow-ticket` apart from the body, not as a line in it.

With Spec Kit, also pass the planning folder (`.specify/specs/<name>/` or `.specify/bugs/<slug>/`, still
without the issue number). `workflow-ticket` adds the number to the folder and the `Spec:` or
`Bug notes:` line to the issue.

Ask: **Create as drafted (Recommended)** / **Edit first** / **Stop**. Say what the reviewers changed in the
plan. Then invoke `workflow-ticket` with the draft and keep the issue number.

## Step 2. Branch

Work out the type and slug (see "Naming" in REFERENCE.md). Print the branch name. Invoke
`workflow-branch` with the issue number, type and slug.

## Step 3. Read the repo context

Read the root `CLAUDE.md` in the worktree and the docs it links to. Read
`.specify/memory/constitution.md` if it exists. If there is no `CLAUDE.md`, say so in one line.

## Step 4. Implement

- For an existing issue that has not been planned yet, plan it first (see "Input", a ticket id with
  no branch), and add the comparison to the issue (REFERENCE.md "Blind plan"). When the issue
  has a `## Plan comparison` already, also when it has no branch yet, take the plan from the
  planning folder when it exists, or else write it again from the issue. With a `Plan review:` line,
  the plan review has ended: do not run it again. With no such line and no commit on the branch, run
  it until it ends.
- Before you write code, say in a few lines which files you will change and why.
- With Spec Kit feature planning, work through `tasks.md` and tick each task when it is done.
- With bug triage, run `/speckit-bug-fix slug=NNN-<slug>`, then handle its result (`BUG-TRIAGE.md`).
- When a decision, a count, the scope, the approach or the shape of a test departs from the spec, do the sweep in
  the repo's `docs/development.md` ("Keeping the spec current") before you commit. Spec files that
  change this way do not count toward the 3-file limit below.
- When the scope of the ticket changes, add the dated scope line to the issue ("Tickets").
- When the session makes a decision that no ticket records, or drops an idea with no ticket,
  write a decision record in `docs/decisions/` and commit it with this ticket ("History" in the
  repo's `docs/development.md`). The record does not count toward the 3-file limit below.
- Make one change per ticket. Do not change things nobody asked for.
- If more than 3 hand-written files must change, stop and suggest separate tickets. Generated files
  and lockfiles do not count.
- When behaviour changes, update the docs in the same change.
- Decide whether the ticket is a release ("Is this ticket a release?" in REFERENCE.md). Say in one
  line which it is, and for a release the level and why. A release ticket bumps the version and
  adds its `CHANGELOG.md` entry in this PR.

## Step 5. Test

Run the commands from "Commands" in REFERENCE.md. If none are set, say "No build, format or test
commands are configured" and go on.

With bug triage, then run `/speckit-bug-test slug=NNN-<slug>` and handle its result
(`BUG-TRIAGE.md`).

If something fails, decide which kind of failure it is **before you touch a test**:

- **The code is wrong:** fix it, go back to Step 4, and test again. Ask after 3 failed attempts.
- **The test is wrong:** stop and ask before you change it, unless the issue names that test as
  changed on purpose.
- **The environment is wrong** (tools, PATH, network, auth): stop and ask.

Never hide a timing problem with a sleep or a retry in a test.

## Step 6. Commit

Invoke `workflow-commit` with a one-line description of the diff and the list of files this
ticket changed. With bug triage, the list includes the Markdown files of `.specify/bugs/NNN-<slug>/`,
the path in the issue's `Bug notes:` line. List a planning folder's files by name, not the folder,
so a `review.html` or a leftover build file is not swept in; the page gets its own commit in Step 8.

## Step 7. Review round

Run the code review round (`REVIEW-LOOP.md`) with the plan in the focus text. Before each round,
read REFERENCE.md "Checking review findings" and `REVIEW-LOOP.md` "Code review round". A resume at
this step starts a new round on the current head, unless the loop has ended ("Resume" under "No
requirement or contract change" in `REVIEW-LOOP.md`).

1. The docs check: check the diff against `CLAUDE.md` and the docs it links to. With Spec
   Kit feature planning, also check it against `spec.md` and `plan.md`. With bug triage, check it
   against `assessment.md` and the "Deviations from Assessment" in `fix.md`. Skip the spec review
   page ("The spec review page is not reviewed" in `REVIEW-LOOP.md`).
2. Report the checks that ran and the findings, with `path:lines` and their source, or "No
   deviations found".
3. Check the findings of all three together (REFERENCE.md "Checking review findings"). Fix the
   confirmed ones by the rules of Step 4, and run Step 5 again. With bug triage, a round that
   changed the fix also updates `fix.md` (`BUG-TRIAGE.md`, Edits). Then test the end conditions
   (`REVIEW-LOOP.md` "Codex and Copilot review loop"), because the result goes in the record. Commit
   with `workflow-commit`, the description
   `Address review round <k>` and a body that gives the outcome of each finding, with the record
   that `REVIEW-LOOP.md` "Code review round" describes. A round that fixes nothing commits as that
   section says. Then run the next round, until the loop ends by its rules.

## Step 8. Push and PR

First do the page step ("Spec review page" in REFERENCE.md "Checking review findings"). Then invoke
`workflow-pr`.

The PR body is the record of the ticket that `main` keeps, so it follows "PR body" in
REFERENCE.md: **Testing** says what was checked and what was not, **Plan comparison** comes from the
issue, **Review rounds** holds each rejected finding of both loops from its three sources, and
**State** says what is left open.

A draft PR needs a check, because bot reviewers skip drafts and Step 9 needs a PR that is not a
draft. Read `isDraft` with `gh pr view <n> --json isDraft`, and the comments from all pages with
`gh api --paginate repos/tmathura/claude-runway/issues/<n>/comments --jq '.[] | {login: .user.login, created_at, body}'`
(`gh pr view` gives only the first 100).

- Look only at the comments `workflow-auto: made draft` and `workflow-auto: resumed` that the
  owner's login posted (`gh api user --jq .login`); anyone else can type them. If the PR is
  a draft and the later of these is `made draft`, then `workflow-auto` made the draft. After the
  push, comment `workflow-auto: resumed`, then run `gh pr ready <n>`.
- Leave any other draft as it is: the owner made it. Stop before Step 8b, because bot reviewers
  skip drafts and the poll would only time out. Report that the PR is an owner's draft; the owner
  marks it ready by hand. (Under `workflow-auto`, the ticket is Not done.)
- A resume that starts after this step does this check at once.

## Step 8b. PR review loop

Run the PR review loop (`PR-REVIEW-LOOP.md`) until it ends. Before each round, read REFERENCE.md
"Checking review findings" and `PR-REVIEW-LOOP.md`.

## Step 9. Merge (always ask, unless `workflow-auto` answers)

The PR is ready when all of these are true:

- Both review loops ended by their own rules, and every finding is fixed or rejected with its
  reason. Any reviewer marked unavailable is named as not available in the PR body.
- `gh pr checks <n>` shows every check passed, or there are no checks. Wait for running checks in the
  background with `gh pr checks <n> --watch --interval 30`.
- `gh pr view <n> --json state,isDraft,mergeable,mergeStateStatus,headRefOid` shows `OPEN`, not a
  draft, `MERGEABLE`, `CLEAN`, and a `headRefOid` equal to `git rev-parse HEAD`. Read it after the
  checks have ended: while a required check runs, the state is `BLOCKED`.
- The working tree is clean.

**Bring the branch up to date.** The ruleset on `main` ("Branch rules" in REFERENCE.md) merges a PR
only when its branch has the latest `main` and its CI passed on that code. When `mergeStateStatus`
is `BEHIND` (`main` has moved on), or `mergeable` is `CONFLICTING`, "Fix first" is:

1. `git status --porcelain` must be empty. If not, stop and ask.
2. `git fetch origin`. If it fails, stop and report.
3. `git merge --no-commit --no-ff origin/main`, so the merge stays staged for Step 5. If it
   stops on a conflict that needs a decision, run `git merge --abort`, then stop and ask. Resolve
   any other conflict and stage the result. If it says `Already up to date`, the branch has `main`
   already: read the state again. If it still shows `BEHIND` or `CONFLICTING`, stop and report.
   Otherwise skip point 4 and run the readiness checks again.
4. Step 5 on the staged merge. Stage each fix (`git add -u`, or `git add <path>` for a new file).
   Then commit with `git commit -F <file>`, with a message in the "Naming" format and the
   description `Merge origin/main` (as `workflow-commit` writes it). Git makes the merge commit even
   when the merge changes no file. Then do Steps 7, 8 and 8b on the new head: Step 7 reviews the
   merge commit with the rest of the branch. Run the readiness checks again.

Report the PR URL, the rounds of each loop, any rejected findings, and whether the PR is ready. Then
ask:

- **If it is ready:** **Merge now (Recommended)** / **I'll review it myself first** / **Stop**.
- **If it is not ready:** say what is missing. Ask **Fix first (Recommended)** (back to Step 4) /
  **Stop**. There is no "merge anyway": the constitution allows a merge only when tests and CI pass,
  the review loops have finished, and every finding is fixed or rejected with its reason.

After the user's own review, ask again: **Merge now (Recommended)** / **More changes** (back to
Step 4) / **Stop**. On **Stop**, leave the PR open and keep the worktree.

To merge:

1. Keep the `headRefOid` that the readiness check saw; the user approved that commit. Run the
   readiness checks above again. If `headRefOid` changed, or a check now fails, do not merge: report
   it, go back to the review loops for the new head (for `BEHIND`: "Bring the branch up to date"),
   and ask again.
2. Run `gh pr merge <n> --squash --delete-branch --match-head-commit <approved headRefOid>`. GitHub
   then refuses the merge if anything was pushed after the approval. Pass no message: the squash
   commit must be the PR title and body ("Merge style" in REFERENCE.md).
3. Whatever exit code point 2 gave, check that `gh pr view <n> --json state,mergeable,mergeStateStatus`
   shows `MERGED`. If it is `BEHIND` or `CONFLICTING`, bring the branch up to date and ask again.
   Otherwise, if it is not `MERGED`, stop and report.
4. `ExitWorktree` with `action: "keep"`.
5. Run the "Cleanup" commands in `workflow-branch`. `git branch -D` is safe only after the check
   in point 3. A squash merge makes the branch look unmerged to `git branch -d`.
6. Run `git -C "$MAIN" pull --ff-only origin main`.
7. If the PR raised the mod version, it is a release ("Is this ticket a release?" in REFERENCE.md).
   Do the release run ("Release run" in `RELEASE.md`, with `RELEASE-RECORD.md`) on the merge commit.
   It asks only at its step 3, where it opens the test session and the owner reads the band. When
   its Setup ends it (nothing to run, a release that waits for the owner, a claim that fails, or a
   query error), there is no question and no "Result": report it and go on with point 8. Only when
   its result allows publishing, show the `CHANGELOG.md` summary and the generated notes preview,
   and ask: **Publish (Recommended)** / **Not now**. On **Publish**, write `publish answer: publish`
   to the record, then follow "Publishing" in `RELEASE.md`, with its tag check. On **Not now**, set
   the record's result to `waits` at once ("Result" in `RELEASE.md`), then go on with point 8. After
   a summary while the record is `ready`, "Before a run, read every record" ("Record" in
   `RELEASE-RECORD.md`) brings the run back to this point.
8. Do the history export ("History export" in `EXPORT.md`): the export PR for this ticket. Do
   it after point 7 whatever the release run gave, also when the release waits or failed. Do not
   ask before its merge: the answer to the merge question above covers it. If it fails, the
   ticket is still done. After a summary, read this ticket's export record
   (`<scratchpad>/export-<n>.md`). An open record: go on by "Resume after a summary" in
   `EXPORT-RECOVERY.md`. No record (or one that cannot be read), or a record that says `restarted`:
   start the export at step 1, whose checks leave another run's pieces alone. A closed record that
   does not say `restarted`: do not run step 1 again, but go on to point 9 with the record's outcome
   (`merge commit:`, `no export needed` or `failed:`); for a secret or a private detail, tell the
   owner as the third case of "Resume after a summary" in `EXPORT-RECOVERY.md` says, and for
   `merged find:` as its first case says. With a `merge commit:`, first do the pull of step 12 again
   and read the result of its CI run (wait for a run that is still going, and start no new rerun),
   because the record does not hold them.
9. Report the PR URL, the merge commit on `main`, the release URL if there is one, and the fix
   ticket for a failed release. Report each release run record that is not finished ("Record" in
   `RELEASE-RECORD.md`), with what it asks of the owner. Report the rounds of each loop, any
   rejected findings, and the issue that `Closes #<n>` closed. Report the export PR with its merge
   commit, or why there is none, a pull that failed or a CI run on `main` for the export that did
   not end with `success` (its result, and its link if there is one), and each new sensitive find by
   its kind and place.
