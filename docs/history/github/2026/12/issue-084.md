---
kind: "issue"
number: 84
title: "State each spec fact in one file, and keep operating steps out of a spec"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:43Z"
closed_at: "2026-12-26T00:23:56Z"
url: "https://github.com/tmathura/claude-runway/issues/84"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #84: State each spec fact in one file, and keep operating steps out of a spec

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:43Z, https://github.com/tmathura/claude-runway/issues/84

## Problem

The constitution says to carry a changed decision through every file that repeats it (`.specify/memory/constitution.md:139-143`), and `docs/development.md:442-445` lists the places. Each copy can go stale, and reviews then find the copies one at a time. The constitution says so itself. `docs/conventions.md:53` has the rule "Each fact lives in one file" for docs only. No rule keeps operating steps out of a spec, though `docs/operations.md` exists for them.

copilot-plugin-cc did this in its #201.

## Expected behaviour

Each number, rule, contract shape or decision is stated in one spec file. Other files link to it. Operating steps are in `docs/operations.md`.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Change "Implementation-to-Spec Consistency" in the constitution, and raise its version. Raise it once if #85 lands with it.
- The dated entry in `research.md` and under "Clarifications" is the record, not a copy. A copy that a `speckit-*` skill needs is allowed, such as a field limit in a task or the test commands in `quickstart.md`.
- The sweep replaces a repeated fact with a link.
- The docs check in Step 7 (`.claude/skills/workflow-manual/SKILL.md:206-208`) compares the changed text with the whole spec folder. It reports a repeated fact or an operating step, with the place where it belongs.
- Do not edit merged spec folders.

## Acceptance criteria

- [ ] The constitution, `docs/development.md` and `docs/conventions.md` state the same rule.
- [ ] The sweep says to replace a copy with a link and to keep the dated record.
- [ ] The docs check names both cases.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.


## Plan comparison

Codex and Copilot CLI each wrote a plan from the issue text alone.

- **All agree:** the constitution, `docs/development.md`, `docs/conventions.md` and the docs check of Step 7 change; the dated record and the copies that a `speckit-*` skill needs are allowed; the version becomes 1.4.0; merged spec folders do not change; no tool that looks for repeated facts.
- **Different:** nothing in the approach.
- **Taken from Codex:** the docs check also finds a repeated fact whose source is outside the diff.

Changed by the plan review:

- The docs check names the two allowed cases, and an allowed copy with an old value is a finding (Codex).

Rejected:

- Codex: the plan changes more than three files: the stop at three files asks the owner, and `workflow-auto` goes on.
- Codex: the version is raised once when #85 lands together with this ticket: each ticket has its own PR here, so they do not land together.

Plan review: 1 round, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract
