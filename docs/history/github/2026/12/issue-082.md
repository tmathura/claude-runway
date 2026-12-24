---
kind: "issue"
number: 82
title: "Give resume a table of where each ticket state goes on"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:37Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/82"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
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
