---
kind: "issue"
number: 218
title: "Show the details of a part when the pointer is on it"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:15Z"
closed_at: "2026-12-27T05:27:14Z"
url: "https://github.com/tmathura/claude-runway/issues/218"
headings: ["Problem","Expected behaviour","Solution requirements","Tests that change on purpose","Acceptance criteria","Plan comparison"]
---

# Issue #218: Show the details of a part when the pointer is on it

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:36:15Z, https://github.com/tmathura/claude-runway/issues/218

## Problem

The band has one row, so each part shows its shortest text. There is no place for a figure that is useful but not urgent: the clock time of a reset, the time when the cache goes cold, or what the brackets in the cost part mean. A part that a narrow row drops cannot be seen at all.

[token-weather-usage](https://github.com/augiefra/claude-mods) shows such details in a card when the pointer is on a part, in the desktop app.

## Expected behaviour

When the pointer is on a part, a small card shows its details. The row itself does not change.

## Solution requirements

- Use the `hover` style of `Box` in the mod API. A card is hidden until the pointer is on its part, and the surface shows it without a call to the mod.
- Check in the plan, on each surface, whether the hover works and whether the card moves the row. Principle IV asks for one tree with elements that every surface has. On a surface with no pointer, or where the hover does not work, the band must be the same as today. The PR names such a surface, and the work goes on for the others.
- Start with these details, all from figures that the view has already:
  - `5h`, `7d`: the clock time of the reset, and the forecast in words;
  - `cache`: the clock time when it goes cold, and the share of the last turn that came from the cache;
  - cost: what the figures in the brackets mean.
- The text of the cards comes from pure functions in `hooks/lib/`.
- A detail with no reading shows no line.
- Nothing that a person must see may be in a card only.
- Update `docs/architecture.md` and the mod's README. Credit the idea in `NOTICE`.

## Tests that change on purpose

Tests in `plugins/runway/tests/runway.test.ts` that read all texts of the band, such as "a full calm band has its colours on every surface, and none of them warns", may change to leave out the text of the hidden cards. What they check in the row itself stays.

## Acceptance criteria

- [ ] The plan has a table of what the hover does in the terminal, the desktop app and VS Code.
- [ ] With the pointer on a part, its card shows the details above. With the pointer away, the band is the same as today.
- [ ] The width rules and the order of the parts give the same result as before.
- [ ] A part with a missing reading shows a card without that line, or no card.
- [ ] `node --test` tests cover the text of each card, and a hooks test covers the tree.
- [ ] The change is a minor release, with its `CHANGELOG.md` entry.

## Plan comparison

Codex, Copilot CLI and Claude each planned this. The two reviewers saw the issue text and the code of #214 only.

- **Same in all three:** each part carries its lines of details from the pure functions. The width, the order and the drop rules do not read them. The card is a hidden `Box` inside the `Box` of its part, and the surface shows it with the `hover` style. One tree for every surface. A minor release.
- **The terminal:** Copilot CLI: no pointer there. Codex: to try, because the band can cut the card off. Claude tried it in a hidden terminal: the hover works, and a card above the row is cut off. A card on the row itself shows, but it covers the parts next to it. Taken: above the row, so there is no card in the terminal.
- **VS Code:** Codex found in the docs that the extension ignores the hover. Claude read the page: `display` is not ignored, so the card stays hidden there.
- **So the card shows in the desktop app only.** The issue allows this: the band is the same as today on the other two.
- **Clock times:** 24 hours, with the day of the week when it is not today. Rounded to the minute.
- **Added by the analysis and the plan review:** the card has a background, one line for each detail and at most the width of the band, and moves to the left near the right edge. No card for the cache after a model change. The cache line says "at the last count", and the 5-hour line says "since an earlier reading", because the first prompt counts from the start of the session. No test here can prove how the desktop app draws the card, so the PR and the mod's README say that nobody has seen it there.

Analyze: clean after 11 passes; left: none

Plan review: 3 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

Spec: .specify/specs/218-details-on-hover/

***

**Comment** by `tmathura`, 2026-12-27T04:54:51Z, https://github.com/tmathura/claude-runway/issues/218#issuecomment-8112311510

Plan review round 1 (2026-12-27): Codex needs-attention, 3 findings; Copilot CLI needs-attention, 1 finding

fixed: Codex: the share of the cache can be from a turn before an interrupted one; the text says "at the last count" now

fixed: Codex: the 5-hour figure counts from the last reading before, not always from the prompt before; the text says so now

fixed: Codex, Copilot CLI: a test of the tree does not prove what the desktop app draws; the spec, the PR and the release notes say so now

rejected: Codex, Copilot CLI: a look at the card in the real desktop app before the release: by design: the owner releases #211 to #224 without a look in a real session (decision record 0020); when the card does not show, the band is the same as before

***

**Comment** by `tmathura`, 2026-12-27T04:57:58Z, https://github.com/tmathura/claude-runway/issues/218#issuecomment-8112361505

Plan review round 2 (2026-12-27): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 1 finding

fixed: Codex: a detail that is longer than the band cannot fit by a move to the left; the card is at most as wide as the band now, and the line wraps

fixed: Copilot CLI: the text on a changed model could be read as "no card while a turn runs"; it says now that a running turn with the same model keeps its card, and the tests name both cases

rejected: Codex: the time at which the cache goes cold can come from the time of one turn and the life that a later, incomplete turn reports: rare case: it is the same countdown that the row shows on main, only as a clock time; a change of the countdown is not part of this ticket

***

**Comment** by `tmathura`, 2026-12-27T05:00:35Z, https://github.com/tmathura/claude-runway/issues/218#issuecomment-8112403432

Plan review round 3 (2026-12-27): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 1 finding

fixed: Codex: the 5-hour figure counts from the last reading of this session, not of any session; the text says so now

fixed: Codex: the pointer on the open card keeps the card open; the spec names this case now

fixed: Copilot CLI: the requirement on the place of the card said more than the research; it says now that the place is counted in characters and is near, not exact, in the desktop app
