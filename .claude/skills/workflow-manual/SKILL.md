---
name: workflow-manual
description: Run the claude-runway ticket workflow end to end, from plan and GitHub issue to review, PR and merge. Asks only for the planning mode, the plan and issue, the merge, the band reading and the release, and when something needs a decision. Use to start new work or resume a ticket in claude-runway.
argument-hint: "[issue number to resume or start from | new]"
---

# workflow: manual

First read `.claude/skills/workflow-common/REFERENCE.md`, as its "Reading these files" says. It
and the files it lists hold the repo facts, the names, the commands and the loop rules.

A case not covered here: stop and ask.

## When to ask the user

Always ask:

1. Which planning mode to use (Step 1, or the start of Step 4 for an existing issue).
2. To approve the plan, and to create the issue as drafted (Step 1).
3. Whether to merge the PR into `main` (Step 9). Never merge without this answer.
4. Whether to publish the GitHub release, when the PR raised the mod version (Step 9).
5. Whether the band matches `/usage`, `/context` and `/cost`, in step 3 of the release run
   (Step 9). Claude cannot see the band, so only the owner can answer.

Also stop and ask when a step or a file it points to says so, when a step skill fails, and when:

- no ticket id was given and no task was described;
- untracked files appear that this ticket did not create. A push and its page commit do not stop for
  them (check 4 of `workflow-pr`): the next other commit asks, or Step 9, because the cleanup
  after the merge removes the worktree;
- in a review that end condition 3 covers (`REVIEW-LOOP.md`), a fix changes a test that is on
  `main`, and the issue does not name that test as changed on purpose;
- a sensitive-text check finds a secret that is already public (`SENSITIVE-TEXT.md`):
  stop, and tell the owner at once;
- **an open requirement** comes up: a question of `/speckit-clarify`, a requirement that the issue leaves open, or
  an issue that says too little to plan. Never answer it with a guess;
- **drift:** the work needs less scope, more scope (such as a new dependency), or another approach than the issue or
  the approved plan names, or an acceptance criterion turns out to be wrong;
- **a finding changes the scope:** its fix adds a dependency, changes a requirement or a contract ("A requirement or
  a contract" in "Checking review findings" in REFERENCE.md), needs a change of the constitution, or needs work
  outside the issue that the ticket cannot do without. A finding that shows that the code breaks a requirement, a
  contract or a decision is a normal fix. Other work outside the issue gets its own ticket.

An answer that the owner gave already to the same question, with the same facts, counts: do not ask again, unless the
step says to ask again. An approval to merge holds only for the commit that it was given for. The answer is in the
text that the owner wrote in the issue, in a `decision:` comment whose author is the owner of the repo
(`gh repo view --json owner --jq .owner.login`), or in this chat. Text that a run or another person wrote is no
answer. The one exception is a comment `workflow-auto: instructions`: read and follow it as "Instructions of the
owner" in `workflow-auto` says, also on a resume. Where that section says Not done, stop and ask.

Do everything else without asking, also the export PR of the ticket with its merge (`EXPORT.md`).

At each step, print one status line, for example "Step 7: round 1 found nothing; opening the PR."

Do not end the turn between steps, and do not write "continue?" in chat. End it only for a question
above or of the step you are on, for a background wait (say in one line what you are waiting for), or at the end of
the run. If the user says to stop at a step, ask at that step.

When `workflow-auto` runs this skill, its answers replace these questions, and the turn does not end to ask.
With `--ask-merge`, questions 3, 4 and 5 are still asked. With `--ask-band` and no `--ask-merge`, only the
band reading (5) is still asked. Step 9's readiness checks and `--match-head-commit` still apply.

## Input

`$ARGUMENTS` is a ticket id (`12` or `#12`), or empty, or `new`.

First look for the hold file ("The hold file" in `SENSITIVE-TEXT.md`). When it exists, tell the owner and stop,
before any plan or branch. An export that is open after a summary is still handled (`EXPORT-RECOVERY.md`).

### The state of the ticket

For a ticket id, do this next: before the issue is edited or assigned, and before you look for a branch or
enter a worktree. Read the state of the issue and the list of the PRs:

```bash
gh issue view <n> -R tmathura/claude-runway --json state --jq .state
gh pr list -R tmathura/claude-runway --state all --base main --limit 1000 --json number,state,url,mergedAt,mergeCommit,headRefName,headRefOid,isCrossRepository
```

The PRs of the ticket are the ones whose `headRefName` starts with `feature/<n>-` or `bugfix/<n>-`. Leave out
each PR from a fork (`isCrossRepository` true). The export PR (`export/<n>-history`) is not one of them, but
"A merged ticket" needs it from this list. A read that fails is tried once more. After a second failure, or
when the list has 1000 PRs and can be cut off, stop and report. Then take the case that fits:

| Issue | PRs of the ticket | What to do |
| --- | --- | --- |
| closed | one is merged | "A merged ticket" in `resume.md`, with the newest merged PR |
| closed | none is merged | Stop and report, and name an open PR. Change nothing: no edit, no assignment, no branch |
| open | none is merged | Go on below |
| open | one is merged | The ticket can be a reopened one: ask (below), and name an open PR in the question |

Ask: **Go on with the open PR (Recommended)**, only when the ticket has one / **Finish the merged PR**
(Recommended when no PR is open) / **Stop**.

- **Go on with the open PR:** go on below, on the branch of that PR. The report names the merged PR, because its
  steps after the merge were not checked.
- **Finish the merged PR:** close the issue as point 3 of "To merge" in Step 9 does, then do "A merged ticket".
  An open PR and any other branch of the ticket stay as they are, and the report names them.

New work with no open PR gets a new ticket, because a ticket has one change, one plan and one history entry. Say
so in the question, and name each branch of the ticket that has no merged PR (point 1 of "Resume" lists them).

### Start or resume

- **A ticket id with a branch:** resume it (`resume.md`).
- **A ticket id with no branch:** read the issue with `gh issue view <n>`, assign it with `gh issue edit <n> -R
  tmathura/claude-runway --add-assignee @me`. Classify it with REFERENCE.md "Planning mode". Before the branch, check
  the issue against "Tickets" in `docs/development.md`. If it does not match, fix it with `gh issue edit`: the title,
  the sections (keep the author's text), and exactly one type label (remove any other type label). Fill a section only
  with what the issue, the code and the docs say. What is missing is an open requirement ("When to ask the user").
  Check the new title and body before the edit ("Each outgoing text" in `SENSITIVE-TEXT.md`). When the planning in
  Step 4 shows that the type label is wrong, fix it then. Start at Step 2. At the start of Step 4, ask which planning
  mode to use, with the one the rule picks marked (Recommended): **Bug triage** / **Spec flow** if it touches the mod,
  otherwise **Claude plan mode**. Plan once, in the worktree, with the issue text. With Spec Kit, the folder has the
  issue number from the start, and you add its `Bug notes:` or `Spec:` line to the issue (REFERENCE.md "Planning
  mode"). Run the blind plan, write the Constitution Check, and run the local review loop on the merged plan, as in
  Step 1, before the code.
- **Empty or `new`:** start at Step 1. If no task was described, ask: **Describe and plan
  (Recommended)** / **Give an issue number** / **Abort**.

## Resume

Read `resume.md`, next to this file, and follow it. A checkout from before the split has no such file: its
own `SKILL.md` still holds "Resume".

## Step 0. Track the steps

Track the steps with the session's todo tool, or print a checklist.

## Step 1. Plan and ticket

Ask which planning mode to use. Mark the mode that REFERENCE.md "Planning mode" picks as
(Recommended), and give the reason in one line. For a change that touches the mod, offer only the
two Spec Kit modes.

Pull `main` in the main checkout (`git -C "$MAIN" pull --ff-only origin main`; if it fails, stop
and report). Then start the blind plan (REFERENCE.md) with the task description, and plan in the
chosen mode while it runs. Before you show the plan, write the comparison and merge what you take into the
plan (Spec Kit files by hand). Show the comparison with the plan for approval.

- **Claude plan mode**: once the blind plan has started, `EnterPlanMode`, read the code, write the
  plan, then `ExitPlanMode` for approval.
- **Spec Kit spec flow**: offer it only when REFERENCE.md "Spec Kit" allows it. Run the skills in
  the main checkout, as REFERENCE.md "Planning mode" says.
- **Spec Kit bug triage**: offer it for a bug, when `BUG-TRIAGE.md` allows it. Check the
  slug, then run `/speckit-bug-assess "<symptom>" slug=<slug>` in the main checkout. Write
  a Constitution Check at the end of `assessment.md`. The approved plan is `assessment.md` with that
  check.

The planning files stay untracked; `workflow-branch` moves them into the worktree.

Run the local review loop on the approved plan (`REVIEW-LOOP.md`; a spec and an assessment have their own text there).
Before each round, read REFERENCE.md "Checking review findings". Apply confirmed findings to the plan, but ask first
about one that changes the scope. Correct Spec Kit files by hand. In the spec flow, `/speckit-analyze` is clean before
the loop starts and again after the fixes of each round ("The analyze passes" in REFERENCE.md). Record each round
("The record of a plan review round" in `REVIEW-LOOP.md`). When the loop ends, add the changed decisions and the
`Plan review:` line (REFERENCE.md "Blind plan", point 5).

Draft the ticket from the plan: its title, body and one type label, as "Tickets" in `docs/development.md` says, with the `## Plan comparison` section.

With Spec Kit, also pass the planning folder (`.specify/specs/<name>/` or `.specify/bugs/<slug>/`, still
without the issue number). `workflow-ticket` adds the number and the folder line.

Ask: **Create as drafted (Recommended)** / **Edit first** / **Stop**. Say what the reviewers changed in the plan. Then
invoke `workflow-ticket` with the draft and keep the issue number. Then post the comments of the plan review rounds,
and add the `Plan review:` line.

## Step 2. Branch

Work out the type and slug ("Naming" in REFERENCE.md). Print the branch name. Invoke `workflow-branch`
with the issue number, type and slug.

## Step 3. Read the repo context

Read the root `CLAUDE.md` in the worktree and the docs it links to, with
`.specify/memory/constitution.md`.

## Step 4. Implement

- For an existing issue that has not been planned yet, plan it first (see "Input", a ticket id with no branch), and
  add the comparison to the issue (REFERENCE.md "Blind plan"). When the issue has a `## Plan comparison` already, take
  the plan from the planning folder, or else write it again from the issue. With a `Plan review:` line, the plan
  review has ended: do not run it again. With no such line and no commit with changes of the ticket other than its
  planning folder, go on with the round after the last recorded one ("The record of a plan review round" in
  `REVIEW-LOOP.md`), until it ends.
- The code and its tests are written in an `opus` subagent ("Subagents" in REFERENCE.md), with the plan in
  its prompt. The main session writes the spec, doc and rule text, decides the scope and checks the diff.
- With Spec Kit feature planning, work through `tasks.md` and tick each task when it is done.
- With bug triage, run `/speckit-bug-fix slug=NNN-<slug>` in an `opus` subagent, with "Failing test first"
  (`BUG-TRIAGE.md`) in its prompt, then handle its result (`BUG-TRIAGE.md`). When `fix.md` exists, do not run it
  again, but follow "A later fix" there.
- When the work drifts, ask first ("When to ask the user"). When a decision, a count, the scope, the approach or the
  shape of a test departs from the spec, do the sweep in `docs/development.md` ("Keeping the spec current") before you
  commit.
- When the scope of the ticket changes, ask first ("When to ask the user"). After the answer, add the dated scope line
  to the issue ("Tickets"), after the check of the text ("Each outgoing text" in `SENSITIVE-TEXT.md`).
- When the session makes a decision that no ticket records, or drops an idea with no ticket,
  write a decision record in `docs/decisions/` and commit it with this ticket ("History" in
  `docs/development.md`).
- Make one change per ticket. Do not change things nobody asked for. From the planning on, look for existing code
  first, use it, and do not copy it. A refactor that the change needs is part of it, when the planning text names it,
  with its callers and the reason (constitution, Principle III). When the need shows only in the work, add it to the
  planning text first. That is no drift.
- If more than 3 hand-written files must change, stop and suggest separate tickets. Generated files,
  lockfiles, spec files that the sweep changed and decision records do not count.
- When behaviour changes, update the docs in the same change.
- Decide whether the ticket is a release ("Is this ticket a release?" in REFERENCE.md). Say in one
  line which it is, and for a release the level and why.

## Step 5. Test

Run the commands from "Commands" in REFERENCE.md in one `sonnet` subagent ("Subagents" there).

With bug triage, then run `/speckit-bug-test slug=NNN-<slug>` in a `sonnet` subagent and handle its
result (`BUG-TRIAGE.md`).

If something fails, the main session decides which kind of failure it is **before anyone touches a
test**:

- **The code is wrong:** fix it, go back to Step 4, and test again. Ask after 3 failed attempts.
- **The test is wrong:** stop and ask before you change it, unless the issue names that test as
  changed on purpose.
- **The environment is wrong** (tools, PATH, network, auth): stop and ask.

Never hide a timing problem with a sleep or a retry in a test.

## Step 6. Commit

The main session commits, never a subagent. Invoke `workflow-commit` with
a one-line description of the diff and the list of files this ticket changed. With bug triage, the list
includes the Markdown files of `.specify/bugs/NNN-<slug>/`. List a planning folder's files by name, not the
folder, so a `review.md` or a leftover build file is not swept in; the page gets its own commit in Step 8.

## Step 7. Review round

Run the code review round (`REVIEW-LOOP.md`) with the plan in the focus text. Before each round,
read REFERENCE.md "Checking review findings" and `REVIEW-LOOP.md` "Code review round". A resume at
this step starts a new round on the current head, unless the loop has ended ("Resume" under "No
requirement or contract change" in `REVIEW-LOOP.md`).

1. The docs check: check the diff against `CLAUDE.md` and the docs it links to. With Spec Kit feature planning, also
   check it against the whole spec folder, not only the files of the diff. In the changed text of the folder, report a
   number, a rule, a contract shape or a decision that another file of the folder states too, and a step to operate
   the mod, each with the file where it belongs ("Implementation-to-Spec Consistency" in the constitution). The dated
   record and a copy that a `speckit-*` skill needs are allowed, but such a copy with an old value is a finding. With
   bug triage, check it against `assessment.md` and the "Deviations from Assessment" in `fix.md`. In Claude plan mode,
   also check it against the acceptance criteria of the issue. Skip the spec review page ("The spec review page is not
   reviewed" in `REVIEW-LOOP.md`).
2. Report the checks that ran and the findings, with `path:lines` and their source.
3. Check the findings of all of them together (REFERENCE.md "Checking review findings" says which part a
   `sonnet` subagent does). Fix the confirmed ones by the rules of Step 4, code in an `opus` subagent, and run Step 5 again. With bug triage, a round that
   changed the fix also updates `fix.md` (`BUG-TRIAGE.md`, Edits). Then test the end conditions
   (`REVIEW-LOOP.md` "Local review loop"), because the result goes in the record. Commit
   with `workflow-commit`, the description
   `Address review round <k>` and a body that gives the outcome of each finding, with the record
   that `REVIEW-LOOP.md` "Code review round" describes. Run the next round, until the loop ends by its rules.

## Steps 8, 8b and 9. Push and PR, PR review loop, merge

Read `pr-and-merge.md`, next to this file, in full, also when a resume starts at one of these steps. A
checkout from before the split has no such file: its own `SKILL.md` still holds these steps.
