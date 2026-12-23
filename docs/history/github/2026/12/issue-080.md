---
kind: "issue"
number: 80
title: "Leave open requirements, drift and scope changes to the owner"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:18:32Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/80"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #80: Leave open requirements, drift and scope changes to the owner

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:32Z, https://github.com/tmathura/claude-runway/issues/80

## Problem

`workflow-auto` takes the (Recommended) option for every question that its table does not name (`.claude/skills/workflow-auto/SKILL.md:228`). So a run can decide things that belong to the owner, and then merge them:
- **Open requirements.** `/speckit-clarify` questions get the recommended answer. A thin issue gets its sections filled in by the run (`.claude/skills/workflow-manual/SKILL.md:57-61`).
- **Drift.** When the work departs from the issue, Step 4 only adds a dated scope line (`.claude/skills/workflow-manual/SKILL.md:162`).
- **Findings that change the scope.** A confirmed finding is applied "without asking" (`.claude/skills/workflow-common/REFERENCE.md:225`), also when it adds a dependency or changes a contract.

The open #207 of copilot-plugin-cc asks for the same.

## Expected behaviour

`workflow-manual` asks in these three cases. `workflow-auto` holds the ticket and names the question.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Add the three cases to "When to ask the user" (`.claude/skills/workflow-manual/SKILL.md:12-50`), and one row for each to the table in `workflow-auto`, above "Any other choice".
- A clarify question, a requirement that the issue leaves open, or an issue too thin to plan is never answered by a guess.
- Drift is a scope cut, another approach, or an acceptance criterion found to be wrong.
- A finding changes the scope when it adds a dependency, changes a contract, needs a change of the constitution, or asks for work outside the issue. Use the definition of #61. A finding that shows that the code breaks a requirement is a normal fix.
- A choice that changes none of these still takes the (Recommended) option.
- In plan mode, the docs check of Step 7 also checks the diff against the issue's acceptance criteria.
- Say in the PR that auto runs will hold more often.

## Acceptance criteria

- [ ] `workflow-manual` lists the three cases.
- [ ] `workflow-auto` has a hold row for each, and the hold comment names the question.
- [ ] The reference says that a finding that changes the scope is never applied without asking.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #61
