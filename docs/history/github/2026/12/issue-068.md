---
kind: "issue"
number: 68
title: "Run implementation, tests and finding checks in subagents that name their model"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:17:56Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/68"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #68: Run implementation, tests and finding checks in subagents that name their model

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:17:56Z, https://github.com/tmathura/claude-runway/issues/68

## Problem

The main session does all heavy work, on its most costly model: the implementation (`.claude/skills/workflow-manual/SKILL.md:151`), the commands (`.claude/skills/workflow-manual/SKILL.md:174`), the check of each finding (`.claude/skills/workflow-common/REFERENCE.md:214-236`), and the spec review page (`.claude/skills/workflow-common/REFERENCE.md:250-253`). All the text that this reads stays in its context for the rest of the run.

copilot-plugin-cc did this in its #198 and #168.

## Expected behaviour

The main session keeps the verdicts, the gates, the scope decisions, the commits and the round record. Other work runs in a subagent whose Agent call names its model.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Add a "Subagents" section to `REFERENCE.md`:

  | Work | Model |
  | --- | --- |
  | Implementation with its tests, `/speckit-bug-fix`, a round's fix to code | `opus` |
  | `/speckit-analyze` | `opus` |
  | The rows of "Commands" in one call, and `/speckit-bug-test` | `sonnet` |
  | The first check of a round's findings, in one call | `sonnet` |
  | The spec review page | `sonnet` |

- Never use haiku.
- These stay in the main session: fixes to spec, doc and rule text; `code-review` and the docs check; the calls of the reviewers; the history commands; the band reading; a finding that one search or one file read can check.
- A subagent does not commit, push, write to GitHub, ask the owner, decide a gate or start a subagent. When it needs one of these, or a command fails, it stops and returns the question or the failure.
- One subagent at a time. The main session changes nothing in the checkout while it runs.
- Check each report before use: `HEAD`, branch and staged files are as before; each command has its exit code and last line; the diff is read; the cited text is compared with the file.
- A lost or late report: say in a few lines what to do. Do not port the log file and the long recovery steps of copilot-plugin-cc. #69 would cut them again.
- The page: delete an old content file first. The build passes only with exit 0, `missing anchors: 0`, a changed page and nothing staged. The main session makes the page commit.
- Point to the section from Steps 4, 5, 6, 7 and 8b, and from "Checking review findings". `workflow-auto` answers a returned question from its table.
- Add one sentence to `CLAUDE.md`, and to the hook of #64: a check that a subagent ran counts only by the exit code and output in its report.

## Acceptance criteria

- [ ] Each Agent call in the workflow skills names `sonnet` or `opus`.
- [ ] Steps 4, 5 and 7 and the page step use the section.
- [ ] A subagent that meets a question or a failing test returns it and changes nothing more.
- [ ] The PR body shows one page built this way, with no commit by the subagent.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

Depends on #67
