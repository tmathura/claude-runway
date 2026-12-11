---
kind: "issue"
number: 50
title: "Resume a history export after a summary of the conversation"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-10T12:12:49Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/50"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #50: Resume a history export after a summary of the conversation

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-10T12:12:49Z, https://github.com/tmathura/claude-runway/issues/50

## Problem

Step 1 of "History export" in `.claude/skills/workflow-common/REFERENCE.md` says: when
`ls-remote --heads origin "export/<n>-history"` prints a line, "the branch belongs to another
run. Create nothing, delete nothing, report it, and leave the export for the next run." It says
the same when the folder or the local branch exists. A session whose conversation is summarized
after it pushed its own export branch cannot tell that branch from one of another run, so it
leaves its own export. The next run reads the same rule and leaves it too, so the export of that
ticket waits until the owner removes the branch by hand. The #43 plan review found this and left
it for its own ticket.

## Expected behaviour

A session that made the export branch can find it again after a summary and finish the export:
the review loop, the `--export-base origin/main` check and the merge. A branch of another run is
still never changed or deleted.

## Solution requirements

- Give a session a safe way to know that an export branch, worktree or open export PR is its
  own after a summary (for example a record that the export writes before it creates anything,
  as the release run record does).
- On a resume, go on from the step where the export stopped. Never delete or force-push a branch
  that is not provably this run's own.
- Keep every other rule of "History export".

## Acceptance criteria

- [ ] "History export" says how a session finds its own export after a summary and from which
      step it goes on.
- [ ] A branch, worktree or PR of another run is still left as it is and reported.
- [ ] `workflow-auto` "Ready for the next ticket" counts a resumed export like any other.
- [ ] `npm test` passes.


Depends on #43
