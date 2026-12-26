---
description: "Tasks for #16: Show the newest saved limits reading in every open session"
---

# Tasks: Show the newest saved limits reading in every open session

**Input**: Design documents from `.specify/specs/016-newest-saved-limits-reading/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). Each test fails before its code is there.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The view

- [x] T001 Add `limitsAt` and `ownAt` to `plugins/runway/types/index.d.ts`, to `EMPTY` and to the full view in
  `tests/layout.test.ts`
- [x] T002 [US1] [US3] Write tests in `tests/view.test.ts` for `withNewer` and `withSaved`: later, earlier, equal, no
  time, a time in the future, no reading, resets that have passed, a session whose last answer had no limits (on a
  tick and at a second start), shown limits with a time in the future; the mark, the context, the chart and the cache
  stay (FR-004, FR-006, FR-007, FR-008, FR-011, FR-012)
- [x] T003 [US2] Write tests in `tests/view.test.ts` for the times after a measure, a start, a turn and `/clear`, with
  a newer record shown; a start with its own limits after a saved record with a time; a turn and a measure whose list
  is absent or has no limit that can be read; an older record after limits that left the account, and after limits
  with no reset time; a measure with old limits after limits that left the account (FR-002, FR-009)
- [x] T004 Change `plugins/runway/hooks/lib/view.ts`

## Phase 2: The hooks

- [x] T005 [US1] Write hooks tests in `plugins/runway/tests/runway.test.ts`: a later record shows after one tick, an
  earlier one does not, the read is skipped after a save and done on the next tick, no read with no person at the
  prompt, a store that fails on a tick, the draw after the record was taken, one read and no write on an idle tick, a
  session with no limits of its own that takes no later record (FR-004, FR-005, FR-010, FR-011)
- [x] T006 [US2] Write hooks tests: an answer and a measure that names `rateLimits` save with the time; a turn that
  sent nothing and another measure do not (at a later time than the last answer); a later saved record stays (the
  clock of the test moves between the event and the read of the record); a second event at the same time is saved; the
  limits left while a later record is there; when the limits left, a turn that ends during the measure (with no
  limits, and with limits again), and a measure with old limits during the end of the turn; limits that leave the
  account while an answer saves its limits, side by side; a later measure whose limits are saved although a turn with
  an earlier time changes the view after it; another session saves while the turn reads its figures (FR-001, FR-002,
  FR-003)
- [x] T007 [US3] Write hooks tests for a record with no time (FR-003, FR-006)
- [x] T008 Change `plugins/runway/hooks/runway.ts`, with the shape tag `view-3`

## Phase 3: Docs and release

- [x] T009 [P] Update `docs/configuration.md`, `docs/architecture.md` and `plugins/runway/README.md`
- [x] T010 Raise the version to 0.2.0 with `npm run bump-version -- 0.2.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T011 Run every command in `CLAUDE.md`
