---
kind: "issue"
number: 101
title: "Skip a rate-limited CodeRabbit in the review poll"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-24T08:33:30Z"
closed_at: "2026-12-24T21:18:45Z"
url: "https://github.com/tmathura/claude-runway/issues/101"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #101: Skip a rate-limited CodeRabbit in the review poll

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-24T08:33:30Z, https://github.com/tmathura/claude-runway/issues/101

## Problem

When CodeRabbit reaches its review limit, `.claude/skills/workflow-common/poll-reviews.mjs` waits for it until the 30-minute timeout. The script has `--no-copilot`, but no option to leave CodeRabbit out. On PR #99 (head `7cbd1c4`) and on both heads of PR #100, CodeRabbit wrote "Review limit reached". The run had to use a script of its own to wait for Copilot only.

The CodeRabbit row of "Bot reviewers" in `.claude/skills/workflow-common/REFERENCE.md` says to wait the time that CodeRabbit gives, then to ask for a review. The owner's rule is to skip a limited CodeRabbit, as long as Copilot reviews the PR, and to say so in the PR.

## Expected behaviour

A limited CodeRabbit does not hold a PR. The poll can wait for Copilot only, and the reference says when to do that.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Add `--no-coderabbit` to `poll-reviews.mjs`, in the way `--no-copilot` works. The check for a dropped Copilot request stays on.
- The two options together are bad arguments, because the poll would then wait for nobody.
- Change the CodeRabbit row, the poll's text in "PR review loop" and the rate limit rule in `.claude/skills/workflow-auto/SKILL.md` ("Reviews"): skip a limited CodeRabbit for that head, and name it as not available in the PR body. Copilot and CI are still waited for.

## Acceptance criteria

- [ ] A test covers `--no-coderabbit`: the poll ends with exit 0 when Copilot has reviewed the head and CodeRabbit is limited.
- [ ] A test covers a dropped Copilot request with `--no-coderabbit` (exit 4), and both options together (exit 2).
- [ ] The reference and `workflow-auto` give the same rule.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.


## Plan comparison

- **All plans agree:** add `--no-coderabbit` to the poll in the way `--no-copilot` works, refuse both options together with exit 2, keep the check for a dropped Copilot request, and change the CodeRabbit texts to one rule: skip a limited CodeRabbit for that head and name it in the PR body.
- **When to use the option:** Codex and Copilot CLI repoll with the option once the limit is seen. Claude first planned a poll without CodeRabbit and then a second one. The plan review showed that a second poll can miss a review that ended during the first one. Taken instead: read CodeRabbit's check run on the head before the request and the poll, and then run one poll.
- **How a limit is seen:** a `CodeRabbit` check run on the head with the title "Review rate limited" and the conclusion `neutral`. It came 8 to 25 seconds after the push on all five limited heads of PR #99, #100, #116 and #117. There is no commit status on them.
- **Copilot is not available for the head and CodeRabbit is limited** (raised by Codex): no online reviewer has read the head, so the owner's condition "as long as Copilot reviews the PR" is not met. The run waits for the limit to end and asks CodeRabbit for a review. When it is limited again after that, it counts as a poll timeout (added by the plan review), so the wait has an end.
- **The option also leaves out the reads that only CodeRabbit's rule uses** (added by the plan review), so a failed read of these does not end a poll that waits for Copilot only.
- **Tests:** `parseArgs` leaves the new key out when the option is not given, so no test on `main` changes. Copilot CLI's consistency test for the texts is taken.
- **Dropped:** the poll skips a limited CodeRabbit by itself (Copilot CLI's simpler option). The issue asks for an option.

Plan review: 3 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
