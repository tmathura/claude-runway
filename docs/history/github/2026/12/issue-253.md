---
kind: "issue"
number: 253
title: "Spread the parts of the band over three rows when the wisp is on"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-27T19:18:46Z"
closed_at: "2026-12-27T20:21:50Z"
url: "https://github.com/tmathura/claude-runway/issues/253"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Tests that change on purpose","Plan comparison"]
---

# Issue #253: Spread the parts of the band over three rows when the wisp is on

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-27T19:18:46Z, https://github.com/tmathura/claude-runway/issues/253

## Problem

With the wisp on, the band has three rows, but all the text is in the middle one. The wisp needs 10 columns beside that text (`hasRoom` in `plugins/runway/hooks/lib/grid.ts`). When there is no room, the wisp goes away.

The owner tried version 0.19.0 in a real session on 2026-12-27, with the earth wisp:

- The wisp was there while no agent ran.
- Three agents started, and the wisp went away. The band adds the agents text (`3 agents running`) at the moment when the wisp must show its small flames.
- The owner made the window wide and tried again. The text filled the whole row, and the wisp did not come back.

So the state "agents run" is hard to see in real use. The two rows above and below the text stay almost empty.

## Expected behaviour

With the wisp on, the parts are spread over the three rows, and the wisp is at the right edge. This is a sketch with made-up figures and shortened texts:

```
5h 42% · 7d 61%                                            wisp
ctx 38% · cache 4m                                         wisp
cost $4.20 · 3 agents running            flame flame flame wisp
```

The longest row is much shorter than the one row of today, so the wisp has room in a narrower window, also while agents run.

## Solution requirements

- With the wisp shown, each part has a fixed row:

  | Row | Parts |
  | --- | --- |
  | 1 | The 5-hour limit and the 7-day limit |
  | 2 | The context and the cache |
  | 3 | The cost and the agents |

- A part never changes its row. A yellow or red part moves to the front of its own row only, and keeps its colour.
- A part with no reading leaves its place out. The other parts stay in their rows, and the band keeps its three rows.
- The wisp stands at the right edge of the band, with no empty column to its right. Today one column is empty there.
- The wisp has room when each of the three rows fits beside it. While agents run, row 3 also keeps room for the small flames, three at most.
- Only the race after a reset may go over text, as today. It never covers a yellow or red part in any of the three rows, and the text comes back at once. The flames, the dots, the sparks and the `z` never cover text.
- When a row does not fit beside the wisp, or there are fewer than three rows, the wisp goes away as a whole. The band is then the one row of today, with the same order and the same rule for the parts that it drops.
- With the wisp off, the band does not change at all.
- The cards with the details still belong to their part, on each of the three rows.
- `Less motion` works as today.
- Change the rule in "The wisp" in the constitution that puts all the text in the middle row, and add a decision record. Record 0021 keeps its text and gets a link to the new record.
- The mod reads nothing new and saves nothing new.
- The release is version 1.0.0. The owner decided this on 2026-12-27: the mod is ready for its first full version. Nothing that a person set stops working.

## Acceptance criteria

- [ ] With the wisp on and enough room, the limits are in row 1, the context and the cache in row 2, and the cost and the agents in row 3.
- [ ] A yellow or red part stays in its row and comes first there.
- [ ] A width at which version 0.19.0 hides the wisp while three agents run now shows the wisp with its three flames, and no text is covered or cut. A test uses texts as long as those of a real session.
- [ ] The last column of the band holds the wisp in its calm state.
- [ ] In a race, no yellow or red part of any row is covered, and all text is back after it.
- [ ] With too little width or fewer than three rows, the band is the same one row as in version 0.19.0.
- [ ] With the wisp off, the present tests of the band pass with no change.
- [ ] The constitution, the decision records, the READMEs and the pictures that show the wisp in the band say and show the new layout.
- [ ] The change is release 1.0.0, with its `CHANGELOG.md` entry.


## Tests that change on purpose

These tests on `main` say where the text and the wisp are while the wisp shows, so this ticket changes them (2026-12-27):

- `tests/grid.test.ts`: every test that calls `gridOf`, `hasRoom` or `wayOf`, because these functions get the three rows and no longer one row.
- `plugins/runway/tests/runway.test.ts`: the tests that run with the wisp on, and their helpers (`withWisp`, `linesOf`, `POSES`, `poseOf`), where they give the place of a text, of a card or of the wisp, or the width at which the wisp comes or goes away.
- `tests/acts.test.ts` and `tests/wisp-picture.test.mjs`: only where they give the scene of the race or the list of the pictures.

No test of the band without the wisp changes. One test in `plugins/runway/tests/runway.test.ts` runs at each width with the option off and on: its text changes for the wisp, and what it expects with the option off stays the same.

## Plan comparison

The plans of Codex, Copilot CLI and Claude agree on the main points: a pure function puts the parts in three fixed rows, `arrange` orders each row by itself, the room and the way of the race are looked at for each row, the room of row 3 comes from the places of the flames in `acts.ts`, and the one row without the wisp stays as it is.

They differ in these points:

- **The place of the wisp.** Copilot CLI makes it 9 columns wide. Codex and Claude keep 10 and move the drawing one column to the right. Taken: 10, because the `z` would stand against the text with 9.
- **The other small drawings (dots, sparks, `z`, drop).** Rows 1 and 3 had no text before. Claude leaves a small drawing out when it would cover a text. Copilot CLI keeps room for the flames only and does not name the others. Taken: Claude's rule.
- **The card of a part in row 1.** Codex wants room for it. Claude first let every card open upward, so that a terminal cuts off the cards of the two limits. The plan review changed this: with the wisp, a card of rows 1 and 2 opens downward, and is drawn after the rows. A full-screen terminal then shows the cards of all three rows, and cuts off only the rest of a card that is too long, as in 0.19.0.
- **A picture of the band.** Codex wants a picture that shows the band with the wisp. No present picture does. Taken: a new one, `docs/wisp-band.svg`, made by the same functions as the band.

Analyze: clean after 9 passes; left: none

Plan review: 3 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

Spec: .specify/specs/253-spread-parts-over-three-rows/

***

**Comment** by `tmathura`, 2026-12-27T19:32:51Z, https://github.com/tmathura/claude-runway/issues/253#issuecomment-8128676019

Plan review round 1 (2026-12-27): Codex needs-attention, 3 findings; Copilot CLI needs-attention, 3 findings

fixed: Codex, Copilot CLI: the release of 1.0.0 has no band reading, and no task writes down the exception: T006 now adds decision record 0025 for this one version, as 0020 did for the releases before. The owner approved the exception on 2026-12-27, and steps 1, 2 and 4 of the release run must pass.

rejected: Copilot CLI: change Principle V itself, or wait for a reading by the owner: by design: the constitution allows a principle that is not met when the owner approves it and Complexity Tracking names it. Both are done.

fixed: Codex: SC-003 asks for every part at each width, but the one row drops parts: the criterion now says which rule holds with the wisp and which one without it.

fixed: Codex: the look in a terminal checks one card only: T009 now looks at a card of each row.

fixed: Copilot CLI: a full-screen terminal loses the cards of the two limits: a card of row 1 now opens downward, over rows 2 and 3, so nothing is lost (FR-010, research.md §4). Claude Code 2.1.323 has the name that this needs.

fixed: Copilot CLI: no case for the wisp that goes away when agents start: the spec names it, and T003 tests it.

rejected: Copilot CLI: keep room for the flames at all times: by design: the wisp would go away sooner than it must (research.md §2).

***

**Comment** by `tmathura`, 2026-12-27T19:37:20Z, https://github.com/tmathura/claude-runway/issues/253#issuecomment-8128762394

Plan review round 2 (2026-12-27): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 2 findings

fixed: Codex: the race can turn before it is at a text in a wide window, but the spec said that it goes over all three rows: the spec now names the way of 70 columns at most, as today, and T001 tests which rows it reaches.

fixed: Codex: in a narrow window a terminal shows only the last line of the `cache` card, and not the time at which the cache goes cold: with the wisp, a card of row 2 now opens downward too, so its first line shows (FR-010). T009 looks at it at 64 columns.

fixed: Copilot CLI: the place of a card beside the wisp and its hover group have no test: FR-013 gives the rule, and T003 tests both, also for the second part of a row.

fixed: Copilot CLI: "texts as long as in a real session" has no numbers: SC-002 now gives the texts and the widths. With three agents they need 78 columns, and 153 in 0.19.0.

rejected: Copilot CLI: make the hover group and the way of the pointer requirements of their own: wording only: they are how FR-010 is met, research.md §4 names them, and T003 and T009 check them.

***

**Comment** by `tmathura`, 2026-12-27T19:39:35Z, https://github.com/tmathura/claude-runway/issues/253#issuecomment-8128806835

Plan review round 3 (2026-12-27): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 3 findings

rejected: Codex: change the publish rules of the release run and of workflow-auto for this one version: by design: the owner's decision is an exception for 1.0.0 only, written in decision record 0025, as 0019 and 0020 did for the releases before. The rules stay as they are for each later release.

fixed: Codex: the spec does not say if a part has a card during a race: it has none, as today. FR-010 says it, and T003 tests it.

fixed: Copilot CLI: a card that opens downward covers the part below it: research.md §4 names it as a known limit. An upward card of 0.19.0 does the same to what is above it.

fixed: Copilot CLI: the hover group is not tested with the oldest supported version: T008 runs the hooks tests with Claude Code 2.1.323 too.

rejected: Copilot CLI: the number of lines that a terminal shows is no acceptance criterion: by design: T009 looks at it before the commit.

fixed: Copilot CLI: "three rows or more" has two readings: FR-005 names `maxRows`, the rows that Claude Code gives the band.

loop ended: no finding changed a requirement or a contract
