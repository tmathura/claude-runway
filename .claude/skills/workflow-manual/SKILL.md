---
name: workflow-manual
description: Run the claude-runway ticket workflow end to end (blind plans and plan, GitHub issue, worktree branch, implement, test, commit, review rounds with code-review and the local reviewers, PR, PR review loop, merge). Asks only for the planning mode, to approve the plan and issue, before merging the PR into main, and before publishing a version's GitHub release; everything in between runs without asking unless something needs a decision. Use to start new work or resume a ticket in claude-runway.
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

Do everything else without asking: the branch, tests, review, commits, the local review loop, applying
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

- **A ticket id with a branch:** resume it (`resume.md`).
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
  Constitution Check, and run the local review loop on the merged plan, as in Step 1, before the
  code. When the issue has a `## Plan comparison` already, Step 4 says what is left of this.
- **Empty or `new`:** start at Step 1. If no task was described, ask: **Describe and plan
  (Recommended)** / **Give an issue number** / **Abort**.

## Resume

Read `resume.md`, next to this file, and follow it. A checkout from before the split has no such
file: its own `SKILL.md` still holds "Resume".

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

Run the local review loop on the approved plan (`REVIEW-LOOP.md`). Before each round, read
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
- The code and its tests are written in an `opus` subagent ("Subagents" in REFERENCE.md), with the plan in
  its prompt. The main session writes the spec, doc and rule text, decides the scope and checks the diff.
- With Spec Kit feature planning, work through `tasks.md` and tick each task when it is done.
- With bug triage, run `/speckit-bug-fix slug=NNN-<slug>` in an `opus` subagent, then handle its result
  (`BUG-TRIAGE.md`). When `fix.md` exists, do not run it again: `BUG-TRIAGE.md` says how a later fix is made.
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

Run the commands from "Commands" in REFERENCE.md in one `sonnet` subagent ("Subagents" there). If none are
set, say "No build, format or test commands are configured" and go on.

With bug triage, then run `/speckit-bug-test slug=NNN-<slug>` in a `sonnet` subagent and handle its
result (`BUG-TRIAGE.md`).

If something fails, the subagent returns it and changes nothing but the report of its bug skill. The main
session decides which kind of failure it is **before anyone touches a test**:

- **The code is wrong:** fix it, go back to Step 4, and test again. Ask after 3 failed attempts.
- **The test is wrong:** stop and ask before you change it, unless the issue names that test as
  changed on purpose.
- **The environment is wrong** (tools, PATH, network, auth): stop and ask.

Never hide a timing problem with a sleep or a retry in a test.

## Step 6. Commit

The main session commits, never a subagent ("Subagents" in REFERENCE.md). Invoke `workflow-commit` with
a one-line description of the diff and the list of files this ticket changed. With bug triage, the list includes the Markdown files of `.specify/bugs/NNN-<slug>/`,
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
3. Check the findings of all of them together (REFERENCE.md "Checking review findings" says which part a
   `sonnet` subagent does). Fix the confirmed ones by the rules of Step 4, code in an `opus` subagent, and run Step 5 again. With bug triage, a round that
   changed the fix also updates `fix.md` (`BUG-TRIAGE.md`, Edits). Then test the end conditions
   (`REVIEW-LOOP.md` "Local review loop"), because the result goes in the record. Commit
   with `workflow-commit`, the description
   `Address review round <k>` and a body that gives the outcome of each finding, with the record
   that `REVIEW-LOOP.md` "Code review round" describes. A round that fixes nothing commits as that
   section says. Then run the next round, until the loop ends by its rules.

## Steps 8, 8b and 9. Push and PR, PR review loop, merge

Read `pr-and-merge.md`, next to this file, in full, also when a resume starts at one of these steps. A
checkout from before the split has no such file: its own `SKILL.md` still holds these steps.
