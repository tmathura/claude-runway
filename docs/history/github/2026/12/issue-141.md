---
kind: "issue"
number: 141
title: "Bring the bug skills and the upgrade text in line with a same-version Spec Kit upgrade"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-25T12:32:31Z"
closed_at: "2026-12-26T05:10:08Z"
url: "https://github.com/tmathura/claude-runway/issues/141"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #141: Bring the bug skills and the upgrade text in line with a same-version Spec Kit upgrade

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T12:32:31Z, https://github.com/tmathura/claude-runway/issues/141

## Problem

`docs/development.md` ("Upgrading") says: "Running the same version again changes only the `installed_at` times." That is not true for this repo now.

A trial for #14 ran `specify integration upgrade claude` with Spec Kit 1.2.2, the version of the repo, in a fresh clone. It ended with exit 0 and changed more than the times:

- `.claude/skills/speckit-bug-assess/SKILL.md`, `.claude/skills/speckit-bug-fix/SKILL.md` and `.claude/skills/speckit-bug-test/SKILL.md` were written again. The header has other lines (`source: extension:bug`, `user-invocable`, `disable-model-invocation`), and there is a new title line and a new instruction about dots and hyphens in command names.
- `.specify/extensions/.registry` lists the three skills under `registered_skills`. In the repo that list is empty.

`specify extension update bug` after it changed nothing more.

So a person who follows the text sees changes that the text does not expect, and cannot tell them from damage.

## Expected behaviour

After a same-version upgrade, `git diff` shows only what the text says.

## Solution requirements

- Run the upgrade of the same version, and read the diff of the three skills and the registry.
- Either commit the files as the upgrade writes them, so that the sentence is true again, or change the sentence to name these files. Prefer the first way, when the workflow skills still work with the new text of the bug skills.
- Do not edit a managed file by hand.

## Acceptance criteria

- [ ] A same-version `specify integration upgrade claude` in a fresh clone changes only what `docs/development.md` says. The PR shows the output.
- [ ] The three bug skills can still be started by the workflow, as `BUG-TRIAGE.md` describes.
- [ ] `npm test` passes.


## Plan comparison

Copilot CLI wrote a plan from the issue text alone. The plan of Codex is missing: its account hit the usage limit on 2026-12-25.

- **Both agree:** commit the files as the upgrade writes them, with no edit by hand; leave `docs/development.md` as it is; prove it with a second upgrade in a fresh clone; check that the workflow can still start the three skills.
- **Different:** nothing in the approach.

Changed by the plan review:

- Each of the three skills is started once with an input that stops before it writes a file: assess in the session, fix and test in a subagent, as `BUG-TRIAGE.md` uses them (Copilot CLI).

Plan review: 1 round, Codex not available (usage limit), Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

***

**Comment** by `tmathura`, 2026-12-26T05:03:31Z, https://github.com/tmathura/claude-runway/issues/141#issuecomment-8085123021

Plan review round 1 (2026-12-25): Copilot CLI needs-attention, 1 finding. Codex: not available (usage limit).

fixed: Copilot CLI: the plan did not show that the workflow can still start the three skills. Each skill is now started once with an input that stops before it writes a file.

loop ended: no finding changed a requirement or a contract
