---
kind: "issue"
number: 60
title: "Open a new PR when the only PR of the branch is closed"
state: "closed"
state_reason: "completed"
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-22T10:04:25Z"
closed_at: "2026-12-25T08:51:20Z"
url: "https://github.com/tmathura/claude-runway/issues/60"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #60: Open a new PR when the only PR of the branch is closed

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-22T10:04:25Z, https://github.com/tmathura/claude-runway/issues/60

## Problem

`.claude/skills/workflow-pr/SKILL.md` ("Create or update") looks for a PR with `gh pr view` and has
two cases: "No PR yet" and "PR already open". `gh pr view` also returns a closed PR of the branch
when no PR is open: for the branch of PR #31 it prints `"state":"CLOSED"`. The skill has no case for
that. A run can then edit the body of the closed PR and never open a new one. This can happen to an
export branch whose first export PR was closed as failed and that is made again later, such as
`export/32-history` (PR #34 is closed). A reviewer raised it in the review of #50, where it was out
of scope.

## Expected behaviour

A closed or merged PR of the same branch counts as "No PR yet", and the skill opens a new PR.

## Solution requirements

- Read `state` in "Create or update" and take the "PR already open" case only for `OPEN`.
- Never edit or reopen a closed or merged PR.
- Check the other places in the workflow skills that call `gh pr view` without a number for the same
  gap.

## Acceptance criteria

- [ ] `workflow-pr` says what to do when the only PR of the branch is closed or merged.
- [ ] `npm test` passes.


## Plan comparison

- **Agree:** Codex, Copilot CLI and this plan name the same cause: the lookup reads `state` and does not use it. All change `workflow-pr/SKILL.md` and `workflow-manual/resume.md`. Only an `OPEN` PR is edited, and a closed or merged one leads to a new PR.
- **Differ, the command:** Codex and Copilot CLI keep `gh pr view`, because that is the smaller change. This plan uses `gh pr list --head`, as `EXPORT-RECOVERY.md` does already. #73 asks this ticket to leave out PRs from forks and to name the closed PR, and one `gh pr view` shows only one PR.
- **Differ, a merged PR in `resume.md`:** Copilot CLI counts it as "no PR yet". Codex keeps it as a sign that the work after the merge is due. This plan stops and reports it, because #74 makes the rule for that case, and a new PR for merged work would be wrong.
- **Taken from Codex:** a lookup that fails is never "no PR".
- **Taken from Copilot CLI:** a test for the rules in both files. It is in this plan too.
- **Added by the plan review:**
  - Only PRs to `main` count (`--base main`).
  - A list of 100 PRs can be cut off, so it stops the run, as in `EXPORT-RECOVERY.md`.
  - The skill looks for the PR again just before it creates or edits one, because the PR can close while the body is written.
  - `resume.md` keeps the field `reviewDecision`. An open PR wins. With none open, a merged one stops the run, and a closed one counts as no PR.
- **Rejected in the plan review:**
  - Codex: the PR review loop needs a rule for a new PR number: step 1 of each round reads the number again, and `workflow-pr` prints it.
  - Codex: a run of the whole skill against a sample PR as a check: the lookup is run by hand on real branches, and a test holds the text of the rules.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
