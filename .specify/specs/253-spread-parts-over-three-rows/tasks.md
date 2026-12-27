---
description: "Tasks for #253: Spread the parts of the band over three rows when the wisp is on"
---

# Tasks: Spread the parts of the band over three rows when the wisp is on

**Input**: Design documents from `.specify/specs/253-spread-parts-over-three-rows/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). They fail before the code is there. The tests of the band without the
wisp stay (SC-001).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The grid

- [x] T001 [US1] [US2] Write tests in `tests/grid.test.ts` and `tests/acts.test.ts`: the fixed rows, also with parts
  that are missing and with an empty row; the order inside a row; the last column; the room of each row on both sides of
  its limit, with 0 to 4 agents and with texts as long as in a real session; the room to come and to stay; a small
  drawing that would cover a text; every scene but the race against a text in each row; the way of the race with a
  coloured part in each row, and which rows it reaches at a narrow and at a wide width; and all text after the race
  (FR-001 to FR-009, SC-002, SC-004)
- [x] T002 [US1] [US2] Change `plugins/runway/hooks/lib/grid.ts` and `plugins/runway/hooks/lib/acts.ts` (FR-001 to
  FR-009)

## Phase 2: The band

- [x] T003 [US1] [US2] [US3] Write tests in `plugins/runway/tests/runway.test.ts`, on each surface (the cases at each width and the
  start and the end of agents in the terminal only, because each surface gets the same tree): three rows with
  every part, a missing part, a red part, three agents at a width at which 0.19.0 has one row, the card of a part in
  each row, with its place inside the columns beside the wisp and the hover group that it shares with its part, also for
  the second part of a row, the start and the end of agents at a width with room for the texts only, the race over three
  rows, no card during a race and the cards back after it, less motion, and each width from 1 to 200 with the wisp on
  and off (FR-001 to FR-011, FR-013, SC-001 to SC-004)
- [x] T004 [US1] [US2] Draw the three rows in `plugins/runway/hooks/runway.ts`, with `startOf` in `lib/layout.ts` (FR-001 to FR-011, FR-013)

## Phase 3: Docs and release

- [x] T005 [P] Make `docs/wisp-band.svg` with `scripts/wisp-picture.mjs` and `CHARACTERS` of `lib/wisp.ts`, and test it in `tests/wisp-picture.test.mjs`
  (FR-012)
- [x] T006 [P] Change the constitution, add decision record 0024 with its line in `docs/decisions/README.md` and the
  link in record 0021, and update the docs that [plan.md](plan.md) names, also the sentences about the cards (FR-012,
  FR-010). The constitution gets a new version of its own. Record 0025 holds the owner's exception to the band reading
  for version 1.0.0 only: what the owner read, what replaces the reading, and that steps 1, 2 and 4 of the release run
  must pass
- [x] T007 Raise the version to 1.0.0 with `npm run bump-version -- 1.0.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T008 Run every command in `CLAUDE.md`, and the hooks tests also with Claude Code 2.1.323, the oldest supported
  version
- [x] T009 Look at the band with the wisp in a hidden full-screen terminal: calm, with three agents, with a red part, in
  a race, with too little room, and at a card of each of the three rows: at 120 columns each one is readable and leaves
  the wisp free, also when the pointer goes from a part of row 1 down onto its card. At 64 columns the `cache` card
  shows its first line. This ends before the commit. Name the surfaces that nobody has seen in the PR (SC-005, FR-010)
