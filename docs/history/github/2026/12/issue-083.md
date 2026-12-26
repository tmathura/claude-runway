---
kind: "issue"
number: 83
title: "Add the failing test first, a way to the spec flow and the test.md order to bug triage"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:40Z"
closed_at: "2026-12-25T23:57:26Z"
url: "https://github.com/tmathura/claude-runway/issues/83"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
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


## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** the test fails before the code changes, and `fix.md` records it; the `Mode:` line and the way to the spec flow, with the `bug` label kept; `workflow-auto` holds such a ticket, unless the owner decided it already; `test.md` is deleted before a later fix; the managed skills do not change.
- **Different:** Codex keeps the row about the overwrite of `test.md` for a run after a summary. The plan deletes `test.md` before every new run of the test, so nothing is ever overwritten and the row goes away, as Copilot CLI proposes.
- **Taken from Codex:** the PR review loop needs no text of its own, because its fixes follow "A later fix" too.
- **Taken from Copilot CLI:** `tests/shared-settings.test.mjs` reads the old row, so it changes with it.

Changed by the plan review:

- The test that must fail first does not stop the subagent. A test that passes, or fails for another cause, does (Codex, Copilot CLI).
- A ticket that goes to the spec flow loses its old `Plan review:` line, and a resume finds `Mode: spec flow` (Codex).
- "A later fix" names the PR review loop (Codex).

Rejected:

- Codex: a `fix.md` with no `test.md` needs more checks at a resume: such a state has changes that are not committed, so the resume compares them with the plan and runs the tests.
- Codex: the plan changes more than three files: the stop at three files asks the owner, and `workflow-auto` goes on.
- Codex, Copilot CLI: the resume table does not exist yet: #82 merges before this ticket.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
