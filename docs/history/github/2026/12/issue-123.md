---
kind: "issue"
number: 123
title: "Make the sensitive-text check fast on long repeated texts"
state: "closed"
state_reason: "completed"
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-25T02:44:36Z"
closed_at: "2026-12-25T14:02:42Z"
url: "https://github.com/tmathura/claude-runway/issues/123"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #123: Make the sensitive-text check fast on long repeated texts

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T02:44:36Z, https://github.com/tmathura/claude-runway/issues/123

## Problem

Some patterns in `scripts/history.mjs` are slow on a long text that repeats one short part. The PR review of #70 measured it: 32,000 characters that only repeat `a.`, `a_`, the word `Authorization` or a phone number take about 4 to 6 seconds in `findSensitive`. The code before #70 is as slow on the same texts. The causes are the patterns for email addresses, for phone numbers and for long runs of letters.

GitHub keeps a comment of up to 65,536 characters, and the time grows faster than the length. So one such comment can hold up each `scan`, `check` and `export`. The measurement stopped at its time limit, so the patterns for cookies, private keys and web addresses were not measured.

## Expected behaviour

The check of a text of 65,536 characters takes about a second at most, also when the text repeats one short part.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Measure every pattern first, also the three that were not measured.
- Find everything that the check finds today, and replace each find to its end.

## Acceptance criteria

- [ ] A test checks repeated texts of 65,536 characters for each pattern, with a time limit.
- [ ] A comparison of the old and the new patterns on many random texts shows no lost find.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.


## Plan comparison

Blind plans by Codex and Copilot CLI, before they saw Claude's plan.

- **Agree:** the cause (a pattern reads the same run again from each character); measure every pattern alone first; change only the slow ones; the old patterns stay in a test that compares both on random texts with a fixed seed; a time test with 65,536 characters for each pattern in a process that can be stopped.
- **Measured by Claude:** the slow patterns are email address (18 to 26 seconds), URL with a password (up to 9 seconds) and JWT (about 1 second for `eyJ-`). Cookies, private keys and phone numbers are fast. The phone number in the issue is slow because of the email pattern.
- **Differ:** Codex suspected the pattern for names that end with `_token`. It takes under 1 ms. Codex also names a simpler option, to skip the email pattern when a text has no `@`. One `@` in the text would make it slow again, so it is not used.
- **Differ:** Copilot CLI wants a bug triage folder and an option of `findSensitive` for the pattern table. The issue asks for Claude plan mode, and the test can compare the patterns directly.
- **Taken from them:** count the line numbers of the finds step by step (Copilot CLI, also in Claude's plan); run the random texts through the whole check too (Codex).
- **From the plan review:** each repeated text goes through the whole check and has one second, the target of the issue (Codex). The comparison covers the full result, with kind, group and line, because a lost secret could hide under an email address (Codex). Rejected: the optional part could skip a later URL (Copilot CLI). When that part does not fit, the match ends before `://`, so the search goes on right there. The test gets this case.

Plan review: 1 round, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
