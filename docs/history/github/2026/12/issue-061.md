---
kind: "issue"
number: 61
title: "End a review loop when no finding changes a requirement or a contract"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:17:36Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/61"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #61: End a review loop when no finding changes a requirement or a contract

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:17:36Z, https://github.com/tmathura/claude-runway/issues/61

## Problem

The Codex and Copilot loop ends only when every reviewer approves, or when every finding left was rejected before (`.claude/skills/workflow-common/REFERENCE.md:342-345`). Late rounds find points in text that the round before added, so a loop can run for many rounds. The plan review of #50 took 19 rounds. `workflow-auto` has no cap (`.claude/skills/workflow-auto/SKILL.md:218`). The rule "wording only, from round 3 on" (`.claude/skills/workflow-common/REFERENCE.md:448-455`) limits only `code-review` and the docs check. A resume at Step 7 always starts a new round (`.claude/skills/workflow-manual/SKILL.md:203-204`).

copilot-plugin-cc fixed this in its #183. Its result is in `REVIEW-LOOP.md`, "No requirement or contract change".

## Expected behaviour

A round whose checked findings change no requirement and no contract applies its fixes, runs its checks, and then ends the loop. A resume does not open that loop again.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Three end conditions, tested in this order: every finding was rejected in an earlier round; every reviewer approves and no finding is confirmed or unclear; no finding changes a requirement or a contract. The third is tested after the fixes and checks, and before the record.
- Write one definition of "changes a requirement or a contract": a requirement, an acceptance criterion, a decision, the scope, or a published contract. Here a contract is a setting or option, the state types in `plugins/runway/types/index.d.ts`, a file format, and what the band shows. #80 uses the same definition.
- Code that breaks one of these counts. A fix that only adds a test or corrects wording does not. An unclear finding always keeps the loop open.
- The third condition does not hold when a ready reviewer gave no report, when the round leaves a `not applied:` line, or when `HEAD` moved after the reviewers started. For a moved head, write `head moved: the next round reviews the whole branch` and run that round. An empty commit is not a content change (see #58).
- `workflow-manual` asks **End the loop here (Recommended)** / **Run one more round**. `workflow-auto` ends the loop and lists the round's findings under "To verify".
- The round record ends with `loop ended: no finding changed a requirement or a contract`. A code round also has `reviewed head: <sha>`. The end line counts only when that head is the parent of the round commit.
- `## Plan comparison` ends with a line `Plan review: <n> rounds, <reviewer> <verdict>, ...; exit: <reason>`. A resume reads it.
- The rule covers the plan review, the code review round, and the Codex and Copilot round inside the PR review loop. It does not cover the bot reviewers.
- A fix that changes a test that is on `main` is not applied by this rule. Also change the row "A test would need changing" (`.claude/skills/workflow-auto/SKILL.md:216`): a test that the issue names as changed on purpose is no hold.
- Remove "Later rounds take substance only" and its pointer in "Checking review findings" (`.claude/skills/workflow-common/REFERENCE.md:226-227`).
- Update steps 1, 7 and 9 of "Ticket workflow" in `docs/development.md`.

## Acceptance criteria

- [ ] The three end conditions, their order and the head check are in the reference.
- [ ] `workflow-manual` asks the question. `workflow-auto` ends the loop and lists the findings.
- [ ] A resume does not open an ended loop again.
- [ ] The wording-only rule is gone.
- [ ] `## Plan comparison` ends with the `Plan review:` line.
- [ ] A test that the issue names as changed does not hold the ticket.
- [ ] The PR body shows at which round the new rule would have ended the plan reviews of #50 and #32.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.
