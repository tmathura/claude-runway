---
kind: "issue"
number: 65
title: "Split the workflow reference into files read at the step that needs them"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:17:47Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/65"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #65: Split the workflow reference into files read at the step that needs them

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:17:47Z, https://github.com/tmathura/claude-runway/issues/65

## Problem

Each workflow skill reads all of `.claude/skills/workflow-common/REFERENCE.md` first, and again after each summary. The file is 105,923 bytes, about 26,500 tokens (bytes / 4). The release, history export and sensitive-text sections are 62% of it.

| Start, at `434fa2a` | Bytes | About tokens |
| --- | --- | --- |
| `/workflow-manual` | 127,136 | 31,800 |
| `/workflow-auto` | 155,888 | 39,000 |

copilot-plugin-cc did this in its #167 and #172, and split its export text in #162 and #199.

## Expected behaviour

`REFERENCE.md` keeps what every step needs, and an index. Each loop or long procedure is in its own file, read at the step that needs it. A `workflow-auto` start loads only the release parts it uses. No rule changes.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- New files next to `REFERENCE.md`:
  - `BUG-TRIAGE.md`: "Bug triage" (`.claude/skills/workflow-common/REFERENCE.md:156-187`).
  - `REVIEW-LOOP.md`: the Codex and Copilot loop, "Background calls", "Code review round" (`.claude/skills/workflow-common/REFERENCE.md:302-456`).
  - `PR-REVIEW-LOOP.md`: `.claude/skills/workflow-common/REFERENCE.md:457-558`.
  - `RELEASE-RECORD.md`: "Tag check", "Record", Setup step 1 with "Table as proof" and its comment query, and step 4, the CI run. `workflow-auto` needs these at its start and after each merge.
  - `RELEASE.md`: the rest of "Release run", and "Publishing".
  - `EXPORT.md`: when, rules, the normal steps, the PR body.
  - `EXPORT-RECOVERY.md`: "Resume after a summary" (`.claude/skills/workflow-common/REFERENCE.md:1139-1256`), "A failed export" and the rare cases of the record.
  - `SENSITIVE-TEXT.md`: `.claude/skills/workflow-common/REFERENCE.md:1447-1485`. It gets its own file because `workflow-commit` and `workflow-pr` need it on every ticket.
- "Is this ticket a release?", "Checking review findings", "Blind plan" and "PR body" stay in `REFERENCE.md`.
- Move the text word for word. Change only pointers. Do not take copilot-plugin-cc's release or export text: it lacks this repo's rules from #22, #32, #36, #42, #43 and #50.
- Add "Reading these files" to `REFERENCE.md`: the index, and the rule to read a file once at its step, and again after a summary, a pull or a change of checkout. A reviewer or a subagent reads its files fresh. The "Read it again" sentences follow this rule.
- Update each pointer: the skills, the script comments, `docs/development.md`, the constitution, the tests, and the hook of #64 with its test. The start checks of `workflow-auto` (`.claude/skills/workflow-auto/SKILL.md:88-177`) point into several moved parts. Leave merged decision records as they are.
- If this is too large for one review, move the export and sensitive text first, then the rest, and say so in the PR.
- Run #48, #49, #53 and #58 after this ticket. They edit the moved text.

## Acceptance criteria

- [ ] The eight files exist, and the index names each one with the step that reads it.
- [ ] A word diff in the PR shows that only pointers changed.
- [ ] A search in the PR shows no pointer to an old place.
- [ ] A `workflow-auto` start on a ticket that is no release loads neither `RELEASE.md` nor `EXPORT-RECOVERY.md`.
- [ ] The PR gives the bytes before and after for a manual start, a resume and an auto start.
- [ ] A test checks that each file in the index exists, and that each split file is in the index.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #64
