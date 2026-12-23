---
kind: "issue"
number: 89
title: "Deny force-pushes and edits of managed Spec Kit files in the shared settings"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:58Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/89"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #89: Deny force-pushes and edits of managed Spec Kit files in the shared settings

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:58Z, https://github.com/tmathura/claude-runway/issues/89

## Problem

"Never force-push" (`.claude/skills/workflow-common/REFERENCE.md:203-205`) and "managed files: do not edit them" (`docs/development.md:325-328`) are rules in text only. A long run with a summarized context can break them. The ruleset on GitHub protects `main`, but not a ticket branch or the managed files.

The open #195 of copilot-plugin-cc asks for the same.

## Expected behaviour

Claude Code refuses these actions in every clone, and each step of the workflow still runs.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Add `permissions.deny` to the file of #64: a push to `main`, a force-push, `git reset --hard`, `rm -r`, and Edit and Write on `.specify/templates/`, `.specify/scripts/`, `.specify/extensions/` and `.claude/skills/speckit-*/`.
- These commands of the workflow must still work: `git push --force-with-lease=refs/heads/export/<n>-history:` (`.claude/skills/workflow-common/REFERENCE.md:1314`), `git worktree remove --force` (`.claude/skills/workflow-common/REFERENCE.md:833`, `.claude/skills/workflow-common/REFERENCE.md:1112`), `git branch -D`, `git push origin --delete` and `git checkout --theirs -- <file>`.
- Try each pattern in Claude Code, also with `git -C <folder>` and in a command with `&&`. Write in the PR what a pattern does not catch. The list guards against a slip. It is not a security wall.
- The files under `.specify/` that are written by hand stay editable: `memory/`, `specs/` and `bugs/`. An upgrade of Spec Kit still works, and `docs/development.md` says how.
- Add `permissions.allow` with read-only calls that the workflow runs often. Allow nothing that writes.
- `workflow-auto` does not edit `.claude/settings.json`, except in a ticket whose issue asks for it.
- Extend `tests/shared-settings.test.mjs`.

## Acceptance criteria

- [ ] The deny list is there, and the test checks it.
- [ ] The PR shows each pattern tried, and each command in the list above still allowed.
- [ ] The allow list holds only read-only calls, and the test checks it.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #64
