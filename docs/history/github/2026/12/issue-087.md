---
kind: "issue"
number: 87
title: "Let workflow-auto start from a new task text"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:52Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/87"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #87: Let workflow-auto start from a new task text

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:52Z, https://github.com/tmathura/claude-runway/issues/87

## Problem

`/workflow-auto` needs an issue. To run a new idea without questions, the owner must first run Step 1 of `workflow-manual` or write the issue by hand. The row for Step 1 says "Not reached" (`.claude/skills/workflow-auto/SKILL.md:205`).

The open #196 of copilot-plugin-cc asks for the same.

## Expected behaviour

`/workflow-auto new <task text>` plans the task, creates the issue, and runs it as a run of one ticket.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- The run approves its own plan and draft, and lists both under "To verify".
- `new` with no text stops before anything is done.
- The check of the local reviewers runs before an issue is made.
- A stop before the issue exists puts the task text, the question and the state under "Not done".
- An open requirement holds, as #80 says. The run does not fill it in.
- Both flags still work.
- Update the `description`, the `argument-hint` and `docs/development.md`.

## Acceptance criteria

- [ ] `/workflow-auto new <text>` creates and runs one issue.
- [ ] `/workflow-auto new` alone stops with a message.
- [ ] The approved plan and draft are under "To verify".
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #86
