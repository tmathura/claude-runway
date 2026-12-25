---
kind: "issue"
number: 53
title: "Check every red CI run on main once and make at most one fix ticket"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-11T03:12:08Z"
closed_at: "2026-12-25T19:04:55Z"
url: "https://github.com/tmathura/claude-runway/issues/53"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #53: Check every red CI run on main once and make at most one fix ticket

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-11T03:12:08Z, https://github.com/tmathura/claude-runway/issues/53

## Problem

The reviews of #43 (PR #51) found gaps in how `.claude/skills/workflow-auto/SKILL.md` handles a
red CI run on `main`. The gaps were already on `main` before #43, so #43 left them for this
ticket.

- **A release run at the start of a run.** "Input" in `workflow-auto` can do a release run before
  the queue ("No release and no record"). "Ready for the next ticket" runs only after a merge in
  this run, so its red-CI rule never sees that release's merge commit.
- **A Setup that stops before step 4.** "Ready for the next ticket" says "For a release, step 4 of
  its release run already says so". When Setup ends the release run before step 4 (a claim that
  fails, a release that waits), no step checks CI on the merge commit.
- **"New tickets" can make a second ticket.** "After each merge", "New tickets" makes a ticket for
  "CI failures the PR did not cause". It runs before "Ready for the next ticket", which leaves a
  red run to the owner when the release record is `failed` and names a fix ticket, or says
  `fix ticket: creating`. A second issue for one defect can follow.
- **A record that cannot be read.** The red-CI rule reads only the PR's release run record. It
  does not say what to do when the record cannot be found or read, for example on another
  checkout.
- **A `workflow-ticket` failure for a CI fix ticket.** The "Publish the release" row has a rule
  for a fix ticket that could not be created (no retry, because GitHub may have made the issue).
  A CI fix ticket has no such rule: the row "A step skill fails" retries it, which can make a
  second issue.

## Expected behaviour

Each red CI run on `main` after a merge or a release run of this run is checked once, gets one
fix ticket or one "For you" line, and never two issues for one defect.

## Solution requirements

- Check CI on the merge commit of a release run at the start of a run, and of a release run whose
  Setup ended before step 4, by the red-CI rule of "Ready for the next ticket".
- Make "New tickets" leave out the red CI runs on `main` that "Ready for the next ticket"
  handles.
- Say what the red-CI rule does when the PR's release run record cannot be read.
- Give a `workflow-ticket` failure for a CI fix ticket the same no-retry rule as a release fix
  ticket: list each red run under "For you" and stop the run early.
- Change no step of the release run.

## Acceptance criteria

- [ ] A red CI run on the merge commit of a release run at the start of a run, or of a release run
      whose Setup ended before step 4, gets a fix ticket or a "For you" line.
- [ ] "New tickets" makes no ticket for a red CI run on `main` that "Ready for the next ticket"
      handles.
- [ ] The red-CI rule says what happens when the release run record cannot be read.
- [ ] A `workflow-ticket` failure for a CI fix ticket is not retried, and the run stops with each
      red run under "For you".
- [ ] `npm test` passes.


## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** one shared rule for a red CI run on `main` in `workflow-auto`, used after a merge and after a release run at the start of a run, also when Setup ended that run. "New tickets" leaves these runs out. A record that cannot be read gives no fix ticket, and a failed `workflow-ticket` call is not retried. No step of the release run changes.
- **Taken from Codex:** the result of each check is noted in the report, so a run that goes on after a summary does not check the same commit again.
- **Only in Claude's plan:** an open issue for the same failure is used as the fix ticket, in place of a second one.
- **Not taken:** nothing.
- **From the plan review (Codex):** the result of step 12 of the export is used too, so a commit is not checked twice; a release run of another session that is not finished also gives no fix ticket; before an early stop, all merge commits are checked, so each red run is listed. Nothing was rejected.

Plan review: 1 round, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract
