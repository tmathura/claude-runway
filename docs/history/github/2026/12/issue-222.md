---
kind: "issue"
number: 222
title: "Show the wisp at the right edge of the band"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:30Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/222"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #222: Show the wisp at the right edge of the band

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:36:30Z, https://github.com/tmathura/claude-runway/issues/222

## Problem

The band is one row of text, and it has no place for the wisp of #221.

**Changed on 2026-12-26:** the wizard became a wisp, a small flame with two eyes. The owner looked at trials of both. The wizard needs 6 rows and has too many small parts for a terminal.

## Expected behaviour

A person who turns the wisp on sees it at the right edge of the band, on every surface that has the band. A person who does not turn it on sees no change.

## Solution requirements

- One option in `plugin.json` (`userConfig`) turns the wisp on: the text field `wisp` with the list `off` and `water`. `off` is the default. `water` is the blue wisp of #221. #224 adds more names to the same list. A value outside the list counts as `off`.
- With the wisp on, the band has 3 rows. The text is in the middle row and starts at the left, as today. The wisp has a fixed place of 10 columns at the right edge.
- Build the text and the wisp as one grid of cells with a pure function. A dot of the wisp wins over the text in its cell. This makes it possible to cross the text (#223) on every surface.
- The wisp goes away as a whole, and the band is one row, when `maxRows` is less than 3 or when the parts of the band do not fit beside it in `bodyColumns`. No part of the band is dropped to make room for the wisp. The plan says how to keep the band from changing between 1 and 3 rows again and again when a figure gets one character longer.
- The wisp also goes away while the band is collapsed, for a survey, and in a run with no person at the prompt.
- Use only `Box` and `Text`. Outside the terminal the font is not fixed-width by default, so use the `mono` property of `Box` where the drawing needs it.
- An error in the code of the wisp must never take the band away.
- This ticket draws the still calm pose only. #223 adds the states and the motion.
- Read no file while drawing, start no process and use no network.
- Update `docs/architecture.md`, `docs/configuration.md` and the mod's README.
- Step 3 of the release run in `.claude/skills/workflow-common/RELEASE.md` says that the band is one row. Say there that this holds with the wisp off, and what the owner sees with the wisp on (found in the review of #220).

## Acceptance criteria

- [ ] With the option off, the tree of the band is the same as before.
- [ ] With the option on, the owner has seen the wisp at the right edge in Windows Terminal, the desktop app and VS Code, or the PR names the ones that nobody has seen.
- [ ] When there are too few rows or columns, the wisp is gone, and the band is one row with the same parts as before.
- [ ] A failure in the code of the wisp still draws the band.
- [ ] Hooks tests cover the option, the width, the height, a collapsed band and the failure, on all three surfaces.
- [ ] The change is a minor release, with its `CHANGELOG.md` entry.

Depends on #220 and #221
