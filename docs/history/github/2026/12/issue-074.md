---
kind: "issue"
number: 74
title: "Resume a ticket whose PR has merged, and stop on a closed issue"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:15Z"
closed_at: "2026-12-25T18:01:01Z"
url: "https://github.com/tmathura/claude-runway/issues/74"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #74: Resume a ticket whose PR has merged, and stop on a closed issue

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:15Z, https://github.com/tmathura/claude-runway/issues/74

## Problem

"Input" and "Resume" in `workflow-manual` (`.claude/skills/workflow-manual/SKILL.md:51-96`) never read the state of the issue or look for a merged PR.
- A run that ends after the merge, but before the cleanup, the release run or the export, cannot be resumed in a new session. A new `/workflow-manual <n>` goes on as if the work were open.
- A run on a closed issue with no branch edits the issue, plans it again and makes a branch.
- Nothing checks in `workflow-manual` that the merge closed the issue.

The open #191 of copilot-plugin-cc asks for the same.

## Expected behaviour

A closed issue with no merged PR stops the run, and nothing is changed. A ticket whose PR has merged goes on from Step 9 point 4.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Read the issue's state and the ticket's PRs before the "Tickets" check and before a worktree is entered.
- `gh pr list --head` takes no pattern. List the PRs and filter by branch name `feature/<n>-` or `bugfix/<n>-`. Leave out PRs from forks and the export PR.
- Merged PR and closed issue: do Step 9 points 4 to 9, each safe to run again. The release run follows "Record" and never runs twice. A new session has no export record, so the export starts at step 1.
- Merged PR and open issue can be a reopened ticket: ask.
- After a merge, check that the issue is closed. If not, close it with a comment that names the PR.
- This check runs before `workflow-pr`, so it wins over #60 for a merged PR.
- `workflow-auto` still skips closed issues, and its start check still finds a release that never ran (`.claude/skills/workflow-auto/SKILL.md:152-176`). Say so.

## Acceptance criteria

- [ ] A closed issue with no merged PR: the run stops and changes nothing.
- [ ] A merged ticket: the cleanup, the pull, a release run that is due and the export are finished, with no new ticket branch.
- [ ] A merged PR with an open issue asks.
- [ ] After a merge, the issue is closed or gets closed with a comment.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.


## Plan comparison

Blind plans by Codex and Copilot CLI, before they saw Claude's plan.

- **Agree:** one check of the issue state and of all PRs before the ticket is edited or a branch is looked for; the PRs are filtered by branch name; a merged ticket goes on at Step 9 point 4 with steps that are safe to repeat; the issue is checked again after a merge; no release.
- **Differ:** Copilot CLI puts the check in `resume.md` and calls it from "Input". Codex and Claude put it in "Input", because a closed issue with no branch never reaches `resume.md`.
- **Differ:** Codex wants the check of the version from the merge commit and its first parent. Taken.
- **Taken from them:** `docs/development.md` names the check (Codex); the state is read again after the close (Codex); a PR that merges after the check goes to the new section too (Codex).
- **Added by Claude after the comparison:** new work on a reopened ticket gets a branch with another name.
- **From the plan review, round 1:** a merged PR with an open issue always asks, also with an open PR and when the merge is found late (Codex, Copilot CLI); an issue that cannot be closed is reported (Codex); the export is not skipped when an earlier one merged, and its CI run is checked (Codex, Copilot CLI); a leftover remote branch is reported, not deleted (Codex); the export of a merged ticket needs no new merge answer (Codex). Nothing was rejected.
- **From the plan review, round 2:** the close of the issue holds only for the ticket's own PR, so the export of a reopened ticket cannot close it (Codex); new work never picks up the branch of the merged PR (Codex); a test on `main` that asks for the old stop changes with the rule (Codex); the same list of PRs gives the export PR (Copilot CLI).
- **Rejected in round 2:** a recovery for a half-finished export of a lost session: `EXPORT.md` leaves the pieces of another run alone, the report names them, and the next export of any ticket holds this history too (Codex). A rule for worktrees made between #60 and this ticket: there are none (Codex). A split because more than 3 files change: `workflow-auto` goes on in this case (Copilot CLI).
- **Changed in the code review, round 2:** new work on a reopened ticket is not done under the old issue any more. It gets a new ticket, because a ticket has one change, one plan and one history entry. A ticket that already has a second, open PR goes on with it.

Plan review: 2 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
