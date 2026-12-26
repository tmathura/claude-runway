---
kind: "issue"
number: 218
title: "Show the details of a part when the pointer is on it"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:15Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/218"
headings: ["Problem","Expected behaviour","Solution requirements","Tests that change on purpose","Acceptance criteria"]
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
