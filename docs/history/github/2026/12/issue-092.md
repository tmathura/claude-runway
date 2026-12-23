---
kind: "issue"
number: 92
title: "Post each plan review round as a comment on the issue"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:19:06Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/92"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #92: Post each plan review round as a comment on the issue

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:19:06Z, https://github.com/tmathura/claude-runway/issues/92

## Problem

The rounds of a plan review live only in the session's scratchpad until the first commit (`.claude/skills/workflow-manual/SKILL.md:125-128`). A new session, or a session on another computer, cannot see which findings were rejected and why, so the reviewers raise them again. The `Plan review:` line of #61 gives only the result.

The open #181 of copilot-plugin-cc asks for this as one part of a larger record file. This ticket takes that part only, and it is optional.

## Expected behaviour

Each plan review round is a comment on the issue. The history export then brings it into the repo.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- One comment for each round, in the form of #78: the verdicts, and one line for each finding.
- Rounds that ran before the issue exists are posted together once it exists.
- A resumed plan review takes its round number and its rejected findings from the comments of the owner's login.
- Check each comment for sensitive text before it is posted (#72).
- A comment never starts with `decision:`.
- No `review-rounds.md` file. The issue and the PR body hold the record.

## Acceptance criteria

- [ ] Each plan review round has its comment.
- [ ] A resumed plan review goes on with the next number and passes on the rejected findings.
- [ ] A comment from another login is ignored.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #72 and #78
