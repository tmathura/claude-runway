---
kind: "issue"
number: 81
title: "Run speckit-analyze until it is clean, and stop to ask after three passes"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:35Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/81"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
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
