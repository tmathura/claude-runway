---
kind: "issue"
number: 61
title: "End a review loop when no finding changes a requirement or a contract"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-23T20:17:36Z"
closed_at: "2026-12-24T02:13:04Z"
url: "https://github.com/tmathura/claude-runway/issues/61"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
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
- [ ] The PR body shows at which round the new rule would have ended the longest past review loops whose rounds can still be read.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.



Scope change, 2026-12-24 (the owner decided): the criterion on past loops named #50 and #32. It now names the longest loops whose rounds can still be read, as #183 of copilot-plugin-cc does, because the rounds of the plan review of #32 have no record.

## Plan comparison

Claude, Codex and Copilot each planned from the issue text alone.

**Where they agree.** Only workflow text changes: `REFERENCE.md` (one definition, the three end conditions in their order, the records, the resume), `workflow-manual`, `workflow-auto` and `docs/development.md`. No parser, no script, no release. The rule of copilot-plugin-cc (#183 there) is the model.

**Where they differ.**

- Copilot wanted to change the sample text in `tests/collect-rejected.test.mjs` and add a case for the new lines. Not taken: the sample is only data, no code reads the new lines, and an existing case already covers text after an entry.
- Copilot inferred round 16 for #50 and round 2 for #32. Not taken for #32: Codex still had findings in round 2, so its round 2 cannot be shown. For #50 the real review answers were read again.
- Codex pointed out that the summaries of #50 and #32 have no complete record of the rounds. Taken: the PR body says what is proved and what is not.

**What the plan review added or changed.**

- `not applied:` findings stay open: each later round reads them again, and no loop ends while one is open.
- The head check belongs to end condition 3 only. It compares content, so an empty commit does not count as a move.
- Step 4 of the PR review loop now repeats until an end condition holds. Step 5 there always makes its commit, with the subject `Address PR review round <k>`, so that a resume finds it.
- A reviewer whose call fails twice in one round is not ready, in all three reviews and not only in the code review round.
- A test that the issue names as changed is no hold in `workflow-manual` either.
- `docs/development.md` points to the end conditions and does not repeat them.

Plan review: 34 rounds, Codex approve, Copilot approve; exit: every reviewer approved

***

**Comment** by `tmathura`, 2026-12-24T01:21:36Z, https://github.com/tmathura/claude-runway/issues/61#issuecomment-8015900018

workflow-auto: waits for the owner

**Why it stopped.** In code review round 1, the Copilot call failed twice: Copilot started the tool `rg`, which a read-only run does not allow, and the plugin stopped the run. "Background calls" in `REFERENCE.md` says that a reviewer whose code review round call failed twice is not ready for the rest of the ticket, and `workflow-auto` needs both local reviewers. Copilot itself works: it approved the last plan rounds. The same error came up in several plan rounds, and there a retry mostly worked.

**Where it is.** Branch `feature/61-end-review-loop-early` (local only, not pushed), worktree `.claude/worktrees/feature-61-end-review-loop-early`, commit 7eba286. Build, tests, version check, `claude plugin validate` and `claude plugin test` pass. The plan review ended after 34 rounds with both reviewers at `approve`. No PR yet.

**Code review round 1 so far** (no round commit yet, nothing fixed):

- `code-review`, new, looks right, to fix: with an open PR, uncommitted fixes of the PR review loop fit two resume rules. The code review rule would open Step 7 again, and the PR review loop rule sends them to step 2 there. The text must say that they belong to the PR review loop.
- `code-review`, new: a commit that lands during step 4 of the PR review loop is not noticed when end condition 3 fails for another reason. This is close to the class that the plan review rejected (the owner changes the worktree in the middle of a step).
- `code-review`, four points that the plan review rejected: an end record for conditions 1 and 2, a record of step 4 before the commit of step 5, a foreground call that hits its time limit, and the plan-mode plan that is not saved in the issue.
- Codex: plan review findings are written to the issue with no sensitive-text check first. #72 is the ticket for that check.

**One acceptance criterion is met only in part.** The round at which the new rule ends the plan review of #32 cannot be proved. That review ran on another machine, and its rounds are not on GitHub. The issue text proves only "by round 10". For #50, the review answers were read again: round 12 of 19 is the first round after the resume design was settled whose only finding changed no requirement, decision or contract. Codex was at its usage limit in that round.

**Decision needed.**

1. May the run call Copilot again for this ticket, with the instruction "do not use rg" in the focus text? **Recommended**: yes. The other option is to go on without Copilot and to name it in the PR as not available.
2. Is "by round 10" enough for #32? **Recommended**: yes. The other option is to read the session log on the machine that ran #32.

To answer, write a comment that starts with `decision:`, then remove the `question` label. Only a comment from the repo owner counts. Then run `/workflow-auto 61` on this machine, because the branch is only here.

***

**Comment** by `tmathura`, 2026-12-24T01:38:51Z, https://github.com/tmathura/claude-runway/issues/61#issuecomment-8016349125

workflow-auto: hold lifted

The owner answered in chat on 2026-12-24:

1. Copilot may be called again for this ticket, with the instruction not to use `rg`.
2. The criterion on past loops follows #183 of copilot-plugin-cc: the longest loops whose rounds can still be read, with no fixed ticket numbers. The issue text is changed.
