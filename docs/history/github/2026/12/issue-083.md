---
kind: "issue"
number: 83
title: "Add the failing test first, a way to the spec flow and the test.md order to bug triage"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:40Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/83"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #83: Add the failing test first, a way to the spec flow and the test.md order to bug triage

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:40Z, https://github.com/tmathura/claude-runway/issues/83

## Problem

"Bug triage" (`.claude/skills/workflow-common/REFERENCE.md:156-187`) misses three rules:
- Nothing asks for a test that fails before the fix. So nothing shows that the new test would have caught the bug.
- A fix that needs a contract change, or a choice between approaches, has no way out of bug triage. The decision stays in `assessment.md`.
- After a later fix, the old `test.md` stays, marked as verified, until the test runs again. A session that stops in between leaves a wrong proof.

The open #208 of copilot-plugin-cc asks for the same.

## Expected behaviour

A logic bug starts with a failing test. A bug that needs a design goes to the spec flow. A `test.md` that exists always describes the present fix.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- For a logic bug, write the test, see it fail, then change the code. `fix.md` records the failure. A bug that no test can catch, such as one in CI, needs no such test, and the PR says so.
- The Constitution Check ends with `Mode: bug triage` or `Mode: spec flow`. With `Mode: spec flow`, plan the ticket again in the spec flow and keep the `bug` label. `workflow-auto` holds, unless the owner decided it already.
- Such a need that shows only after the fix has started goes to the owner.
- A later fix deletes `test.md` first, then changes the code, then adds the dated entry to `fix.md`, then runs the test. Check if the overwrite row (`.claude/skills/workflow-auto/SKILL.md:222`) is still needed.
- Do not edit the managed `speckit-bug-*` skills. Give the rule in the prompt.
- Update "Bug fixes" in `docs/development.md`.

## Acceptance criteria

- [ ] The bug triage text asks for a failing test before a logic fix, and `fix.md` records it.
- [ ] The Constitution Check ends with a `Mode:` line, and `Mode: spec flow` has a next step.
- [ ] A later fix deletes `test.md` before the code changes.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.
