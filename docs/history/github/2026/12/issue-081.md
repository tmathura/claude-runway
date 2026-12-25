---
kind: "issue"
number: 81
title: "Run speckit-analyze until it is clean, and stop to ask after three passes"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:35Z"
closed_at: "2026-12-25T21:44:53Z"
url: "https://github.com/tmathura/claude-runway/issues/81"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #81: Run speckit-analyze until it is clean, and stop to ask after three passes

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:35Z, https://github.com/tmathura/claude-runway/issues/81

## Problem

Nothing says how long to run `/speckit-analyze` in the spec flow. The reference lists it as a step (`.claude/skills/workflow-common/REFERENCE.md:114-125`), and `docs/development.md:340` calls it "(optional)", while the constitution says that it must run. No record shows that a clean run happened, so a resume cannot tell. The review rounds of a spec ticket do not run it (`.claude/skills/workflow-manual/SKILL.md:200-215`).

The open #210 of copilot-plugin-cc asks for the same.

## Expected behaviour

In the spec flow it is required, runs until it is clean, and leaves a record.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Fix each finding by hand, or give the reason to leave it, then run it again.
- Stop and ask after 3 passes that still report findings, or after a pass that changes nothing. `workflow-auto`: Not done.
- Record the clean run where a resume can read it, for example as a line in the `## Plan comparison` of the issue, next to the `Plan review:` line of #61.
- Run it in each code review round that changed a file of the spec folder. It counts with `code-review`.
- Correct `docs/development.md`.

## Acceptance criteria

- [ ] The reference says that it runs until clean, and when to stop and ask.
- [ ] `docs/development.md` and the constitution agree with it.
- [ ] A clean run leaves a record, and #82 names it.
- [ ] `workflow-auto` has a row for the stop.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.


## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** the rule is in `REFERENCE.md`, and the other files point to it; fix by hand or give the reason, then run again; ask after 3 passes or a pass that changes nothing; a record line in `## Plan comparison` next to the `Plan review:` line; a code review round that changed the spec folder runs it too; a row for Not done in `workflow-auto`; "optional" goes away in `docs/development.md`; the managed skill does not change.
- **Different:** Codex counts a pass as clean only when it reports nothing. The plan also takes a pass whose findings were all left with a reason, because the issue allows to leave a finding with a reason. Copilot CLI changes the constitution too. The plan leaves it, because it already says that `/speckit-analyze` must run on the result.
- **Taken from both:** the PR review loop follows the same rule, and Step 1 of `workflow-manual` names the passes.

Changed by the plan review:

- The record is taken out of the issue before the spec folder changes again, so an old one is never read as clean (Codex, Copilot CLI).
- In a code review round, the passes run right after the fixes, before the tests and the end conditions, and any file of the spec folder starts them (Codex).
- A conflict with the constitution is always fixed, a finding stays open until it is fixed or left with a reason, and a run that fails is no pass (Codex).

Rejected:

- Codex: the plan changes more than three files: the stop at three files asks the owner, and `workflow-auto` goes on.
- Copilot CLI: #82 must be changed now: #82 comes after this ticket, and its plan names this line.
- Copilot CLI: the number of passes must be kept for a resume: a stop asks the owner, and a new session may count again.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
