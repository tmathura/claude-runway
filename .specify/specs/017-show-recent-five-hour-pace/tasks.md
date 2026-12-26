---
description: "Tasks for #17: Show the recent pace of the 5-hour limit in the band"
---

# Tasks: Show the recent pace of the 5-hour limit in the band

**Input**: Design documents from `.specify/specs/017-show-recent-five-hour-pace/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). Each test fails before its code is there.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The readings

- [x] T001 Add `ShareReading` and `recent` to `plugins/runway/types/index.d.ts`, to `EMPTY` and to the full view in
  `tests/layout.test.ts`
- [x] T002 [US1] [US2] Write tests in `tests/view.test.ts` for the kept readings: an answer, a measure that names the
  limits, a later saved reading and a saved reading at the start add one with its time; a start with own limits, a
  measure that does not name them, a turn that sent nothing and a reading with no date as reset time add none; the cut
  to the span; a lower share, and the next one that is not lower; a later window; an earlier window that is still
  open; a window that is over; reset times less than a minute apart; a clock that was set back, where the new reading
  replaces the later ones; a list with no 5-hour limit and an empty one; a saved record with no usable time; `/clear`
  (FR-001, FR-002)
- [x] T003 Change `plugins/runway/hooks/lib/view.ts`

## Phase 2: The forecast

- [x] T004 [US1] [US2] Write tests in `tests/limits.test.ts`: the example of the issue; a burst with a low average; an
  end within 30 minutes; a slow rise; no rise; the sooner end of the two, both ways; the pace that fades while no
  reading comes; one reading; two less than 2 minutes apart; a newest reading older than the span, and one later than
  now; a shown limit of another window, with a lower share or with no reset time; a limit that is reached (FR-003,
  FR-004, FR-005, FR-007)
- [x] T005 [US1] Write tests in `tests/layout.test.ts`: the recent pace in a full band is one row at 80 columns, and
  the `7d` part does not use the readings (FR-006)
- [x] T006 Change `plugins/runway/hooks/lib/limits.ts` and `plugins/runway/hooks/lib/layout.ts`
- [x] T007 [US1] Write hooks tests in `plugins/runway/tests/runway.test.ts`: two answers 15 minutes apart show the
  figure in the warning colour, and a reading of another session counts with its own time; nothing new is saved in the
  store (FR-008)
- [x] T008 Change the shape tag in `plugins/runway/hooks/runway.ts`

## Phase 3: Docs and release

- [x] T009 [P] Update `docs/configuration.md`, `docs/architecture.md` and `plugins/runway/README.md`
- [x] T010 [P] Write decision record 0019 for the releases without a band reading: an exception to record 0014, which
  stays accepted
- [x] T011 Raise the version to 0.3.0 with `npm run bump-version -- 0.3.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T012 Run every command in `CLAUDE.md`
