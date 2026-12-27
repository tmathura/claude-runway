---
description: "Tasks for #223: Let the wisp act out the state of the session"
---

# Tasks: Let the wisp act out the state of the session

**Input**: Design documents from `.specify/specs/223-wisp-acts-out-session/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). They fail before the code is there. Of the present tests, only
the one that SC-004 names changes.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The states and the scenes

- [x] T001 [US1] [US2] Write `tests/acts.test.ts`, and add to `tests/grid.test.ts` and `tests/limits.test.ts`: each
  state, each pair of states, no reading, one missing reading next to a red part, a running turn with no `cache warm`;
  the frames of each move as the table of the spec says, and its length; no cell over the text in any scene but those of
  the race; the way of the race, with and without a yellow or red part, on a wide and on a small row, and the trail
  (FR-001 to FR-005, SC-001, SC-002)
- [x] T002 [US1] [US2] Add the four drawings in `plugins/runway/hooks/lib/wisp.ts`, with their measures in
  `tests/wisp.test.ts` and their names in `tests/wisp-picture.test.mjs`
- [x] T003 [US1] [US2] Write `plugins/runway/hooks/lib/acts.ts`, and change `grid.ts` and `limits.ts` for it (FR-001 to
  FR-005)

## Phase 2: The band

- [x] T004 [US1] [US2] Write tests in `plugins/runway/tests/runway.test.ts`, on every surface: each state; each start of
  a state and each event plays once, in its time, and leaves no timer of the wisp, also next to a pulse of the end time
  that goes on; both events at once; a new event during a move; a new state during an event and during the start of
  another state; another number of agents, in a move and at rest; the text whole after the race, and no card while it
  runs; less motion; `/clear`, a resume and the end of the session during a move, and the new state after them; a survey
  and too little room during a move; two surfaces with different states, and one that sees the same new state later,
  during the move of the other one and after it; an event with one surface that shows the wisp and one that has a survey
  and comes back; an old draw that ends after `/clear`, and a draw that starts
  while `/clear` writes the view; an event while no wisp shows. Change the test that SC-004 names
  (FR-003 to FR-007, SC-003, SC-004)
- [x] T005 [US1] [US2] Show the state and the moves in `plugins/runway/hooks/runway.ts` (FR-002 to FR-007)

## Phase 3: Picture, docs and release

- [x] T006 [US1] Make `docs/wisp-states.svg` in `scripts/wisp-picture.mjs`, with its tests in
  `tests/wisp-picture.test.mjs`, and make both pictures again with the new command of plan.md (FR-008)
- [x] T007 [P] Update `plugins/runway/README.md` (the table of the states), `docs/wisp.md`, `docs/configuration.md`,
  `docs/architecture.md`, `README.md`, `CLAUDE.md` and step 3 of the release run in
  `.claude/skills/workflow-common/RELEASE.md` (FR-008)
- [x] T008 Raise the version to 0.18.0 with `npm run bump-version -- 0.18.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T009 Run every command in `CLAUDE.md`
- [x] T010 Look at the states that can be brought about in a hidden full-screen terminal, and name the others in the PR
  (SC-005). Seen on 2026-12-27 in Claude Code
  2.1.358 on Windows, in a test copy with made-up figures: all seven states, the costly prompt and the race. Not seen: a
  state that real figures bring about, less motion, a normal terminal, the desktop app and VS Code
