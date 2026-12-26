---
description: "Tasks for #19: Pulse the recent pace figure while the pace is high"
---

# Tasks: Pulse the recent pace figure while the pace is high

**Input**: Design documents from `.specify/specs/019-pulse-recent-pace-figure/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). Each test fails before its code is there. A test that is on
`main` changes only because a function got another argument.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The steps

- [x] T001 [US1] [US2] Write tests in `tests/limits.test.ts` for `pulseSteps`: a high pace gives 80 steps, a reading
  that is one minute old gives 40, a pace that gets normal by time gives fewer; an end from the average pace, an end
  in the warning range, a reached limit, no readings and no 5-hour limit give 0 (FR-001, FR-002)
- [x] T002 [US1] Write tests in `tests/limits.test.ts` for a dim step: only the style of `ends in` changes, and the
  tone of the part stays; a test in `tests/layout.test.ts` that the `7d` part never has one (FR-005)
- [x] T003 Add `pulseSteps` and the dim step to `limits.ts` and `layout.ts` in `plugins/runway/hooks/lib/`

## Phase 2: The timer

- [x] T004 [US1] Write hooks tests in `plugins/runway/tests/runway.test.ts`: the colours at each 1.5 seconds on each
  surface, the end after 2 minutes, and a new start with a new reading (FR-001, FR-002, FR-003, SC-001, SC-002)
- [x] T005 [US2] Write hooks tests there for each way that a pulse ends: a normal pace by a new reading, `/clear`, a
  resume, a new start, and the end of the session. Each one counts the redraws after it. And one for each of the three
  places that bring limits, which still runs at `/clear` and starts no pulse (FR-002, FR-004)
- [x] T006 [US2] Write hooks tests there for no pulse: a normal pace, and no person at the prompt; and one for a
  reading of another session that starts a pulse; one with the burn and the pulse at the same time; and one where the
  timer of the pulse fails and the limits are still saved (FR-003, FR-006)
- [x] T007 Add the pulse to `plugins/runway/hooks/runway.ts` (FR-006)

## Phase 3: Docs and release

- [x] T008 [P] Update `docs/configuration.md`, `docs/architecture.md` and `plugins/runway/README.md` (FR-008)
- [x] T009 Raise the version to 0.6.0 with `npm run bump-version -- 0.6.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T010 Run every command in `CLAUDE.md`, and check that `types/index.d.ts` and the shape tag did not change (FR-007)
