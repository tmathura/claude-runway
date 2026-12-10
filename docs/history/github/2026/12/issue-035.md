---
kind: "issue"
number: 35
title: "Use the singular for a count of one on the history pages"
state: "closed"
state_reason: "completed"
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-09T17:07:04Z"
closed_at: "2026-12-09T20:28:29Z"
url: "https://github.com/tmathura/claude-runway/issues/35"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #35: Use the singular for a count of one on the history pages

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-09T17:07:04Z, https://github.com/tmathura/claude-runway/issues/35

## Problem

The history index writes "1 merged changes" for a month with one merged change.

- `scripts/history.mjs` line 1190 always writes `${group.entries.length} merged changes` and `... release runs`, and line 1192 always writes `... raw copies`, whatever the count.
- `tests/history.test.mjs` line 717 asserts the wrong text: `1 merged changes, 0 release runs`.
- Failing case: the export of #32 built `docs/history/README.md` with the line `- [2026-12](2026/12/README.md): 1 merged changes, 0 release runs`. CodeRabbit reported it on export PR #34. An export PR may hold only generated files, so that export was stopped, and the history of #32 is not in the repo yet.

## Expected behaviour

A count of one uses the singular: "1 merged change", "1 release run". "1 raw copy". Other counts keep the plural.

## Solution requirements

- Fix the wording in `scripts/history.mjs` where the pages are built. Do not edit a built page by hand.
- Update the test at `tests/history.test.mjs` line 717, and add a case for a count of one and a count of two.
- Do not change the page layout or any other text.
- After the merge, the next history export writes the history of #32 and of this ticket.

## Acceptance criteria

- [ ] `npm run history -- build` writes "1 merged change", "1 release run" and "1 raw copy" for a count of one.
- [ ] A count of 0 or 2 or more keeps the plural.
- [ ] `npm test` passes with the updated and new assertions.

## Plan comparison

Codex and Copilot each wrote a plan from the issue text alone. Claude planned at the same time. The first Codex call stopped on a usage limit of its account; its one retry, after the limit ended, gave the plan.

**Where the three plans agree**

- Root cause: the month line of the history index in `scripts/history.mjs` (lines 1188 to 1192) puts each count before a fixed plural noun.
- Fix: one small helper that takes the count and both word forms, and gives the singular for a count of one. It is used for the three counts on that line. The branch `no merged change` and the rest of the page stay as they are.
- Simpler option: three inline ternaries. All three plans keep the helper, because it states the rule once.
- Tests: line 717 of `tests/history.test.mjs` expects `1 merged change, 0 release runs`, and a new test has one month with a count of one and one with a count of two, for each of the three nouns.
- No built page is edited by hand, and it is not a release.

**Where they differ**

- Copilot also offers a month with 0 merged changes and 1 release run. Claude first left it out, because a release run entry stays in the month of its merge. The plan review (round 2) showed that such a month can occur, so the plan tests it.
- Claude names the log line `new sensitive finds` (line 1694) as left alone, because it is not a page. The blind plans do not mention it.

**Taken from the blind plans and the plan review**

- From Codex: the tests assert the whole index line of a month, so they also check the link text and the punctuation.
- From the plan review (Codex and Copilot, 5 rounds): assert the index line in the existing tests of a deleted run table (`1 merged change, 0 release runs`), of a month with a merge and a run but no raw copy, and of a month whose only raw copy is gone (`no merged change; [1 raw copy]`).
- Rejected in the plan review (Codex): a test that a month with no merged change and only a deleted run keeps its link (line 1189 decides the link, and this change leaves it as it is); a deleted run added to the fixture with 0 merged changes and 1 live run (the helper takes one number for both the count and the noun, and the deleted-run test already shows `0 release runs`).
