---
description: "Tasks for #213: Wait longer before the 7-day forecast warns"
---

# Tasks: Wait longer before the 7-day forecast warns

**Input**: Design documents from `.specify/specs/213-wait-longer-7-day-forecast/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). The tests of the calm first day fail before the code is there. No
test on `main` changes (SC-002).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The forecast

- [x] T001 [US1] Write tests in `tests/limits.test.ts` for the examples of research §1 that end before the reset, and for both sides of the two
  start values: 30% used one millisecond before and exactly at one full day, and 14.9% and 15% used at exactly one full day.
  At 14% the old code is calm too, so it proves nothing. Also 15% used after 48 hours, whose end is after the reset
  (FR-001, SC-001)
- [x] T002 [US2] Write tests in `tests/limits.test.ts` for a first day that ends just within and just after 24 hours, for
  both sides of one tenth of the window with 50% used, and for 90% used and 100% used on the first day. The lowest share
  gets no such test ([research.md](research.md) §2) (FR-002, FR-004)
- [x] T003 [US1] [US2] Change `Window`, `WINDOWS` and `averageEnd` in `plugins/runway/hooks/lib/limits.ts`. The present
  tests of the `5h` part pass with no change (FR-003, FR-005, SC-002)

## Phase 2: Docs and release

- [x] T004 [P] Update `docs/configuration.md` and `plugins/runway/README.md` (FR-006)
- [x] T005 [P] Credit the start values in `NOTICE` and `plugins/runway/NOTICE` (FR-007)
- [x] T006 [P] Write `docs/decisions/0020-publish-the-wisp-backlog-without-a-band-reading.md` and build the list with
  `npm run history -- build`
- [x] T007 Raise the version to 0.8.0 with `npm run bump-version -- 0.8.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T008 Run every command in `CLAUDE.md`
