---
kind: "issue"
number: 88
title: "Keep the owner's answer to a hold when a later run meets the same question"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:54Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/88"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #88: Keep the owner's answer to a hold when a later run meets the same question

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:54Z, https://github.com/tmathura/claude-runway/issues/88

## Problem

`workflow-auto` reads only a `decision:` comment that comes after the last `workflow-auto: waits for the owner` comment (`.claude/skills/workflow-auto/SKILL.md:194-200`). After a second hold, the answer to the first one is no longer read. If a later run meets the first question again, it holds again, and the owner answers twice.

The open #197 of copilot-plugin-cc asks for the same.

## Expected behaviour

A question that the owner answered on this ticket is not asked again.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Each hold names its question in a form that a later run can match.
- The run applies the earlier answer and lists it under "To verify".
- A hold whose facts are new each time is always asked again: a merge conflict, a changed test, a head that moved, a reviewer that is not ready. List them.
- An answer that says to stop keeps the ticket held until a newer answer.
- As today, only the owner's comments count, and the run never writes `decision:`.

## Acceptance criteria

- [ ] A resumed ticket that meets an answered question goes on.
- [ ] The listed holds are asked again each time.
- [ ] An answer to stop is kept.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Run after #86, which edits the same section.
