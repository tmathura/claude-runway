---
kind: "issue"
number: 82
title: "Give resume a table of where each ticket state goes on"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:37Z"
closed_at: "2026-12-25T23:20:35Z"
url: "https://github.com/tmathura/claude-runway/issues/82"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #82: Give resume a table of where each ticket state goes on

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:37Z, https://github.com/tmathura/claude-runway/issues/82

## Problem

Resume says only "Find where the run stopped" from git and the PR (`.claude/skills/workflow-manual/SKILL.md:85-86`), so each session guesses. A `spec.md` with no `tasks.md` is unfinished planning, not code to write. Round commits that are not pushed need a push, not a new review of the whole branch.

The open #193 of copilot-plugin-cc asks for the same.

## Expected behaviour

Resume picks the step from a table where the first matching row wins, and says which row matched. A state with no row stops and asks.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Put the table in the `resume.md` of #66. Keep it to about 12 rows.
- Planning rows: a spec with no tasks, no clean analyze record (#81), a plan review with no `Plan review:` line (#61), an assessment with no Constitution Check, a plan-mode ticket with no `## Plan comparison`.
- Git rows: changes of the ticket not committed; only the review page not committed; commits not pushed, with and without a PR; the PR head equals `HEAD` and the loop goes on; the loop has ended; changes that nobody can place (ask).
- A merge of `origin/main` that is not committed yet: go on after the merge command in "Bring the branch up to date" (`pr-and-merge.md`). Today `resume.md` sends it to the top of that section, whose first point asks for a clean tree and stops. Found by a review in #67.
- Rows for this repo: a draft made by `workflow-auto` or by the owner (`.claude/skills/workflow-manual/SKILL.md:227-239`), and a merged ticket (#74).
- Never run `/speckit-specify` over a folder that holds a spec.
- A resumed worktree has no `.specify/feature.json`. Write it first for a spec ticket.
- `workflow-auto`: a state with no row is Not done.

## Acceptance criteria

- [ ] Resume names the matching row and its step.
- [ ] Each state in the list has a row.
- [ ] A state with no row stops and asks.
- [ ] A fresh start does not load the table.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #66, #74, #75 and #81



## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** one table in `resume.md`, where the first row that fits wins; the run prints the row and the step; a merge of `origin/main` that is not committed goes on after the merge command; `.specify/feature.json` is written first; `/speckit-specify` never runs over a spec; a state with no row stops and asks, and is Not done in `workflow-auto`; no script.
- **Different:** Copilot CLI puts a merged ticket in the table. The plan leaves it out, because #74 decides it before the table is read, and names this above the table.
- **Taken from both:** the row about changes that are not committed sends the run through the tests and the commit; the existing test for the merge that is not committed changes with its text.

Changed by the plan review:

- A merge that is not committed is looked for before the catch-up with the remote branch, because that step needs a clean tree (Codex, Copilot CLI).
- A draft PR of the owner stops the run before any other row, and changes that are not committed go to the PR review loop only when the PR is no draft and the loop of Step 7 has ended (Codex, Copilot CLI).
- A review page that was cut off has its own place in the table (Codex, Copilot CLI).
- The rows about unfinished planning count only when no commit has the work of the ticket (Codex).

Rejected:

- Codex: a round of the PR review loop that is committed and not pushed is missed: the "Resume" part in `REVIEW-LOOP.md`, which the last row points to, sends it to the push.
- Codex: the row about the `Analyze:` line must check more than the line: #81 takes the line out before the spec changes, so a line that is there is current.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
