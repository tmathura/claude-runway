---
kind: "issue"
number: 60
title: "Open a new PR when the only PR of the branch is closed"
state: "open"
state_reason: null
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-22T10:04:25Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/60"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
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
