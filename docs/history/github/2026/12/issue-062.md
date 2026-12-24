---
kind: "issue"
number: 62
title: "Print short test output in the ticket workflow"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:17:39Z"
closed_at: "2026-12-24T08:24:38Z"
url: "https://github.com/tmathura/claude-runway/issues/62"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Constitution Check","Plan comparison"]
---

# Issue #62: Print short test output in the ticket workflow

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:17:39Z, https://github.com/tmathura/claude-runway/issues/62

## Problem

The workflow runs `npm test` in Step 5 and in each review round (`.claude/skills/workflow-common/REFERENCE.md:102`). A passing run prints 368 lines and 29,131 bytes (measured on 2026-12-23), and all of it stays in the session's context. The same tests with Node's `dot` reporter print 374 bytes.

copilot-plugin-cc did this in its #200.

## Expected behaviour

The workflow's test command prints progress and failures only. A person who runs `npm test`, and CI, keep the full output.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Add a script `test:short` next to `test` in `package.json:15`, with the same `--import ./tests/resolve-ts.mjs` and the same file lists, plus `--test-reporter=dot`.
- Use it in the Test row of "Commands", with `npm run check-version`. Say there: when the short run does not show the cause of a failure, run `npm test`.
- Update step 5 of "Ticket workflow" in `docs/development.md:45`.
- Measure what `claude plugin test plugins/runway` prints. If it is long, say what of it the workflow keeps.

## Acceptance criteria

- [ ] A passing `npm run test:short` prints less than 1 KB and runs the same number of tests as `npm test`.
- [ ] A test made to fail shows its name, its message and its location in the short output (shown in the PR body).
- [ ] `npm test` and CI do not change.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.


## Constitution Check

- Principles I, II and IV (the band): not relevant, because no mod file changes. The script is plain `node`, so it works the same on macOS, Linux and Windows.
- Principle III: met. The reporter is part of Node, so there is no new dependency.
- Principle V: met. `npm test` and CI do not change. The short run has the same tests, checked by the count.

## Plan comparison

Claude (in Claude plan mode) and Codex each planned from the issue text alone. The plan of Copilot is missing: both of its calls stopped, because it started a tool that a read-only run does not allow.

**Where they agree.** One new script with Node's own `dot` reporter, the Test row of "Commands", and step 5 of "Ticket workflow". No wrapper, no CI change, no release.

**Where they differ.** For the output of `claude plugin test`, Codex would keep only the totals if a passing run is long. Not taken: a passing run prints 40 lines (2.8 KB), about a tenth of `npm test`. The command has no short form, and a filter could hide a failure or its exit code. So the workflow keeps all of it.

**What the plan review added or changed.** The plan names its planning mode, names both `claude plugin` commands (`validate` and `test`), and has the Constitution Check above.

Plan review: 1 rounds, Codex needs-attention, Copilot needs-attention; exit: no finding changed a requirement or a contract
