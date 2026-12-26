---
kind: "issue"
number: 88
title: "Keep the owner's answer to a hold when a later run meets the same question"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:54Z"
closed_at: "2026-12-26T02:29:01Z"
url: "https://github.com/tmathura/claude-runway/issues/88"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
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


## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** each hold comment names its question; an answer stays valid for the same question after a hold for another one; the newest answer wins; the holds with new facts (a merge conflict, a changed test, a moved head, a reviewer that is not ready) are asked again; an answer to stop keeps the ticket held until a newer answer; a reused answer is listed under "To verify"; only the skill and its text test change.
- **Different:** both give each question a fixed ID. The plan compares the text and the facts of the question, because the owner would have to copy an ID into each answer, and old comments have none.
- **Added by the plan:** a CI wait, a release with its band reading, and a secret are asked again too, because their facts are new each time.

Changed by the plan review:

- Only a decision to stop keeps the ticket held. A decision to wait longer lets the run go on with the wait (Copilot CLI).
- Decisions in review threads count too, as today (Copilot CLI).
- With more than one question in a hold, each has a number. A decision that fits no single question is not used again (Copilot CLI).

Plan review: 1 round, Codex not available (usage limit), Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
