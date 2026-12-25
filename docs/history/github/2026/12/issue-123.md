---
kind: "issue"
number: 123
title: "Make the sensitive-text check fast on long repeated texts"
state: "open"
state_reason: null
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-25T02:44:36Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/123"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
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
