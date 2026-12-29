---
description: "Tasks for #260: Let the wisp react to the mouse"
---

# Tasks: Let the wisp react to the mouse

**Input**: Design documents from `.specify/specs/260-wisp-reacts-to-mouse/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). They fail before the code is there.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The pure files

- [x] T001 [US1] [US2] [US3] Write `tests/poke.test.ts`: each text of FR-003, also with an end, with two red parts, one agent and a
  missing figure; clicks 1 to 12 with a long time between them, with a trick at each third one; four fast clicks; five clicks with 4999, 5000 and 5001 ms from the first to the fifth; a click
  that would give both a trick and the annoyed wisp, and the next trick after it is the one that was replaced;
  the table of FR-007; the order of the kinds; each wrong value of the store, and another option (FR-003,
  FR-006, FR-007, FR-012 to FR-014)
- [x] T002 [US1] [US2] Write tests in `tests/acts.test.ts` and `tests/wisp.test.ts`: the wide eyes of each kind; the back; the
  jump and the spin for each state, inside 10 columns and 3 rows, with no drawing cut off, 13 frames at most; the annoyed
  wisp; the move of a click in each state changes a cell inside the button (FR-002, FR-005 to FR-009)
- [x] T003 [US1] [US2] [US3] Write `plugins/runway/hooks/lib/poke.ts`, and change `lib/acts.ts` and `lib/wisp.ts` (FR-002, FR-003,
  FR-005 to FR-009, FR-012 to FR-014)

## Phase 2: The band

- [x] T004 [US1] [US2] [US3] Write tests in `plugins/runway/tests/runway.test.ts`: the rows in the terminal are equal to
  the rows of 1.0.1, with the hidden `Box` after them; no such `Box` on the other surfaces, with the option off, with no room, and during a costly prompt and a race; the card
  in each state; a click in each state; the third and the sixth click; the annoyed wisp and its
  end; less motion: the third click moves nothing, and the fifth fast one gives the still annoyed wisp; the number of agents changes during a trick and while
  annoyed; a trick in the calm state plays all its frames, and a click with one agent all 8; a click while annoyed; `change` during a trick; a card text that is longer than its
  columns, with `change` still on its own row; a new state, a costly prompt, a race, `/clear` and a wisp that goes away during a move of a click, with
  no timer left; the next click after it comes back, and after `/clear`, is the first one; a late press; `change`, a new session, a new option, the first option again after a session with another one and after one with `off`, a kind that another session saves with the present option between the two reads of
  the start, a picked kind on another surface, and a store that cannot be read, cannot be
  written, cannot delete or is wrong, each with a press of `change` after it; an answer of the store that comes late, with a click on
  the wisp, a click on `change` and a `/clear` in the meantime; two starts, where only the last answer counts; a new start after a
  kind that could not be saved; a click during `change`; a press of `change` after the end of the session, and on a card from before
  the saved kind came (these since the code review); a trick shows in the rows too (FR-001 to FR-016,
  SC-001 to SC-003)
- [x] T005 [US1] [US2] [US3] Change `plugins/runway/hooks/runway.ts` (FR-001 to FR-016)

## Phase 3: Docs and release

- [x] T006 [P] Add the new drawings to `scripts/wisp-picture.mjs` and its test, and make the pictures again (FR-002, FR-006,
  FR-007)
- [x] T007 [P] Change the constitution, add decision records 0026 and 0027 with their lines in `docs/decisions/README.md`,
  and update the docs that [plan.md](plan.md) names (FR-017)
- [x] T008 Raise the version to 1.1.0 with `npm run bump-version -- 1.1.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T009 Run every command in `CLAUDE.md`. Run the hooks tests also with Claude Code 2.1.323, on a copy of the mod without the
  prop `mono` of #255: this proves that the new `Box` and the button do not take the band away on an older version
- [x] T010 Look at the wisp in a hidden full-screen terminal: at rest, under the pointer, a click in the calm, the
  red, the agents and the works state with the pointer on the wisp all the time, a jump, a spin, the annoyed wisp, the pointer from the wisp to
  the card and a click on `change`, and then a new start with another option changed (2026-12-29: not in the open
  session, because Claude Code does not follow the settings file of a trial), the card in the narrowest window that shows the wisp, the card of a part, and typing after a click. No two clicks come less
  than 600 ms apart, because the clipboard is the one of the owner. This ends before the commit. Only this look can prove
  that the pointer opens the card (FR-001, FR-002, FR-016), so its results go in "Testing" of the PR, with the surfaces that nobody
  has tried. Do not open the PR without them (SC-004, SC-005)
