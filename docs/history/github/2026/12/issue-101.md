---
kind: "issue"
number: 101
title: "Skip a rate-limited CodeRabbit in the review poll"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-24T08:33:30Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/101"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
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
