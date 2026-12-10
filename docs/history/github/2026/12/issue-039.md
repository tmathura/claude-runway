---
kind: "issue"
number: 39
title: "Use the singular for one find in the export message"
state: "closed"
state_reason: "completed"
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-09T20:30:32Z"
closed_at: "2026-12-10T10:01:14Z"
url: "https://github.com/tmathura/claude-runway/issues/39"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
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


## Plan comparison

Plans: Claude, Codex (blind), Copilot (blind).

- **Agree:** all three find the cause at `scripts/history.mjs` line 1695, where the message always writes `new sensitive finds`. All three move the `count(n, one, many)` helper of #35 from inside the index builder (line 1186) to module level, rename the local `count(group)` in `reportFinds` (line 1692) so it does not shadow it, and write the message with `count(fresh.length, "new sensitive find", "new sensitive finds")`. All three change the assertion in the existing kept-copy test (`tests/history.test.mjs` line 820) to the singular; its next line already checks two finds in the plural. All three name the inline `s` suffix as the smaller option and reject it, because it would be a second copy of the rule.
- **Differ:** the name of the local counter (`inGroup`, `countByGroup`, `byGroup`). Codex asks to assert both whole log lines. Copilot also adds a separate test of one pass with two finds and no kept-copy suffix.
- **Taken:** the local counter is `byGroup`. The existing test keeps its two assertions, with the singular on the first; no new test, because that test already gives one find and then two.
