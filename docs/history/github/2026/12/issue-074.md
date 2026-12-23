---
kind: "issue"
number: 74
title: "Resume a ticket whose PR has merged, and stop on a closed issue"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:15Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/74"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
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
