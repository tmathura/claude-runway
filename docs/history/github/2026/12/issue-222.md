---
kind: "issue"
number: 222
title: "Show the wisp at the right edge of the band"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:30Z"
closed_at: "2026-12-27T06:44:05Z"
url: "https://github.com/tmathura/claude-runway/issues/222"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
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



## Plan comparison

Codex, Copilot CLI and Claude each planned this. The two reviewers saw the issue text, the text of #221 and the code of #217.

- **Same in all three:** the option `wisp` with `off` and `water`; a new pure file that puts the text and the wisp in one grid of cells; the room is counted with every part, never by dropping one; the row of today is drawn in every other case and after an error; `Box` with `mono`; a minor release.
- **No change of height again and again:** all three let the wisp come only with some free columns more than it needs to stay. Codex: 1 column. Copilot CLI: 2. Taken: 4, because the time to a reset can go from `2h1m` to `2h` and then to `1h59m`, which is 3 characters more.
- **Taken from Codex:** the memory for this is kept for each surface. The extra texts of the parts use only room that is left beside the wisp.
- **Added by Claude:** with the wisp, the card with the details of a part (#218) has one line, because the terminal shows only the one row above the text.
- **Added by the analysis and the plan review:** each cell of the drawing has its own box, so that a wide letter in the text does not move the wisp. The card has one line only when it fits, and it never covers the wisp. A full-screen terminal shows the card too with the wisp, but only the row just above the text.
- **Dropped by all three:** two boxes next to each other. #223 lets the wisp cross the text.

Analyze: clean after 10 passes; left: none

Plan review: 3 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

Spec: .specify/specs/222-wisp-at-right-edge/

***

**Comment** by `tmathura`, 2026-12-27T06:19:24Z, https://github.com/tmathura/claude-runway/issues/222#issuecomment-8113703904

Plan review round 1 (2026-12-27): Codex needs-attention, 3 findings; Copilot CLI needs-attention, 2 findings

fixed: Codex, Copilot CLI: with the wisp, a card in one line could cut off a detail that shows today. The card has one line only when that line fits. Otherwise its lines stay as they are.

fixed: Codex: the check of each width from 1 to 200 tested the grid only. It goes through the draw hook now, with the option on and off.

rejected: Codex: the wisp shows when wide letters of a font need more room than the free columns: by design: the row of today counts one cell for each letter too, and no such font is known. research.md §5 names the limit.

rejected: Copilot CLI: no test and no gate for a run with no person at the prompt: wrong: such a run has no surface, so nothing asks the mod for a band. The edge case in the spec says so now.

Analyze: clean after 4 passes; left: none

***

**Comment** by `tmathura`, 2026-12-27T06:23:26Z, https://github.com/tmathura/claude-runway/issues/222#issuecomment-8113771248

Plan review round 2 (2026-12-27): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 1 finding

fixed: Codex: an open card could cover the wisp. With the wisp, a card gets its width and its place from the columns beside it.

fixed: Codex: no test had the wisp on and no reading. With no part, the draw hook ends before it asks for the wisp, and a test checks it.

rejected: Copilot CLI: SC-003 and SC-004 let the wisp ship without a look on each surface: by design: the issue allows naming the surfaces that nobody has seen, and the owner decided to publish without the reading (decision record 0020).

Analyze: clean after 7 passes; left: none

***

**Comment** by `tmathura`, 2026-12-27T06:25:38Z, https://github.com/tmathura/claude-runway/issues/222#issuecomment-8113807599

Plan review round 3 (2026-12-27): Codex needs-attention, 1 finding; Copilot CLI needs-attention, 1 finding

fixed: Codex, Copilot CLI: FR-008 promised more for a full-screen terminal than the decision in research.md §3 gives. It now says exactly what the terminal shows: the row just above the text. The decision did not change. Another content for the terminal only needs a second tree, and the constitution wants one tree for every surface.

Analyze: clean after 8 passes; left: none
