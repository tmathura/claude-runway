---
kind: "issue"
number: 39
title: "Use the singular for one find in the export message"
state: "open"
state_reason: null
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-09T20:30:32Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/39"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #39: Use the singular for one find in the export message

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-09T20:30:32Z, https://github.com/tmathura/claude-runway/issues/39

## Problem

The history export prints "1 new sensitive finds" when it finds exactly one.

- `scripts/history.mjs` line 1695 always writes `${fresh.length} new sensitive finds`, whatever the count.
- Failing case: on 2026-12-09 the export of #35 printed `1 new sensitive finds (1 secret, 0 private): see the --finds file.`
- #35 fixed the same mistake on the history index only. Its scope was the built pages, so the `code-review` round of PR #38 left this console line for its own ticket.

## Expected behaviour

The export message gives a count of one in the singular, "1 new sensitive find", and every other count in the plural.

## Solution requirements

- Use the same rule as the history index: a count of one in the singular, every other count in the plural. Reuse the `count` helper that #35 added, if it can be reached from the message without a second copy.
- Change only the noun after the count. The rest of the message (the counts by group, the hint to the `--finds` file) stays as it is.
- No text on a built page changes.

## Acceptance criteria

- [ ] An export with one new find prints `1 new sensitive find`.
- [ ] An export with two new finds prints `2 new sensitive finds`.
- [ ] A test in `tests/history.test.mjs` covers both counts.
- [ ] `npm test` passes.
