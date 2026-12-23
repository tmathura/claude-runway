---
kind: "issue"
number: 75
title: "Catch up with the remote branch when a ticket is resumed"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:17Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/75"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #75: Catch up with the remote branch when a ticket is resumed

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:17Z, https://github.com/tmathura/claude-runway/issues/75

## Problem

Resume finds a branch that is only on `origin` (`.claude/skills/workflow-manual/SKILL.md:79-82`). But when the worktree exists here, nothing compares it with `origin/<branch>` (`.claude/skills/workflow-manual/SKILL.md:83-84`, `.claude/skills/workflow-branch/SKILL.md:27-35`). A commit from another computer or from GitHub is missed until the push is rejected. Two branches of one ticket are not handled either.

The open #192 of copilot-plugin-cc asks for the same. Its first half is already here.

## Expected behaviour

A resumed ticket has the commits of its remote branch before any step runs.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Resume: more than one matching branch, here or on `origin`: stop and ask.
- `workflow-branch`: for a resumed worktree or a reused branch, run `git fetch origin` and `git rev-list --left-right --count <branch>...origin/<branch>`. Then:
  - only remote commits: `git merge --ff-only origin/<branch>`;
  - only local commits: keep them;
  - both, or local changes that block the fast-forward: stop and ask.
- Skip this for a branch just made from `main`, and for a branch with no remote.
- `workflow-auto`: name these stops in the row "Resume stops" (`.claude/skills/workflow-auto/SKILL.md:225`), so the ticket is Not done.
- Keep the `ls-remote` that is in Resume today.

## Acceptance criteria

- [ ] A worktree behind its remote branch is fast-forwarded before any step.
- [ ] A branch that has diverged stops and asks.
- [ ] Two branches of one ticket stop and ask.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Run after #74, which edits the same section.
