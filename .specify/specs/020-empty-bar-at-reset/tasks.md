---
description: "Tasks for #20: Empty the bar in steps when a limit window resets"
---

# Tasks: Empty the bar in steps when a limit window resets

**Input**: Design documents from `.specify/specs/020-empty-bar-at-reset/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). Each test fails before its code is there. A test that is on
`main` changes only because a function got another argument.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The bar of a frame

- [x] T001 [US1] [US2] Write tests in `tests/limits.test.ts` for `drainsOf`: a reset of one window and of both; the
  same reset time, one that is 59 seconds later, one that is 1 minute later; a later one with a higher share; no reset
  time; no reading before; the same number of cells; from 8 cells to 0 (FR-001, FR-007)
- [x] T002 [US1] Write tests in `tests/limits.test.ts` and `tests/layout.test.ts` for the bar of each frame: one cell
  fewer each time, never under the still bar, and all other text as in a still band (FR-002, FR-003)
- [x] T003 Change `limits.ts` and `layout.ts` in `plugins/runway/hooks/lib/`

## Phase 2: The timer

- [x] T004 [US1] Write hooks tests in `plugins/runway/tests/runway.test.ts`: the cells at each 150 ms on each surface,
  and a reset of both windows with the redraws of one timer (FR-002, FR-004, SC-001)
- [x] T005 [US3] Write hooks tests there for each way that the animation ends: its last frame, `/clear`, a resume, a
  new start, the end of the session, another share, and a second reset. Each one counts the redraws after it. Also a
  reading that has no limits any more. And one for a reading with the same share and a reset time some seconds later,
  which does not end it, and one for an answer that still runs at `/clear` (FR-005, FR-006, SC-002)
- [x] T006 [US2] Write hooks tests there for no animation: the first reading of a session, a lower share with the same
  reset time, and no person at the prompt; one for a reset that another session saved; one for a reading that comes
  some time after the old window has ended; one with the burn, the pulse and a reset of the `7d` window at the same
  time; and one where its timer fails and the limits are still saved (FR-001, FR-007)
- [x] T007 Add the animation to `plugins/runway/hooks/runway.ts` (FR-008)

## Phase 3: Docs and release

- [x] T008 [P] Update `docs/configuration.md`, `docs/architecture.md` and `plugins/runway/README.md` (FR-009)
- [x] T009 Raise the version to 0.7.0 with `npm run bump-version -- 0.7.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T010 Run every command in `CLAUDE.md`, and check that `types/index.d.ts` and the shape tag did not change (FR-008)
