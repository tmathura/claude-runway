---
description: "Tasks for #18: Burn the 5-hour share into its new value after a prompt"
---

# Tasks: Burn the 5-hour share into its new value after a prompt

**Input**: Design documents from `.specify/specs/018-burn-five-hour-share/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). Each test fails before its code is there. A test that is on
`main` changes only because a function got another argument, or because it reads the band just after a rise of 1 point
or more: it then waits until the animation is over.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The frames

- [x] T001 [US1] [US2] Write tests in `tests/burn.test.ts` for `burnOf`: rises of 0.9, 1, 2.9 and 3 points, a rise
  that is 3 only after the rounding, a fall, no mark, no 5-hour share, and a mark whose window has ended (FR-001)
- [x] T002 [US1] [US2] Write tests in `tests/burn.test.ts` for `burnRuns`: the text and the style of each frame, for
  values of 1, 2 and 3 digits, `9%` to `12%`, `97%` to `100%`, `98%` to `100%` (the ember), a part that warns, and
  after the last frame (FR-002, FR-004, FR-005)
- [x] T003 [US1] Write tests in `tests/limits.test.ts`: the frame shows only in the `5h` part and only for the share
  it was made for, and the other runs do not change (FR-004, FR-007)
- [x] T004 Add the styles in `plugins/runway/hooks/lib/view.ts`, write `plugins/runway/hooks/lib/burn.ts`, and change
  `format.ts`, `limits.ts` and `layout.ts` there

## Phase 2: The timer

- [x] T005 [US1] Write hooks tests in `plugins/runway/tests/runway.test.ts`: the frames at each 150 ms on each
  surface, with the colours of the fire, and the same frames after a measure that brought the new share before the
  answer ended (FR-003, FR-005, SC-001)
- [x] T006 [US3] Write hooks tests there for each way that an animation ends: its last frame, a new answer, `/clear`, a
  resume, a new start, the end of the session, and another share during the animation. Each one counts the redraws after
  it (FR-006, FR-007, SC-002)
- [x] T007 [US3] Write hooks tests there for no animation: no person at the prompt, a turn of a subagent, and a share
  that another session saved (FR-001)
- [x] T008 Add `play` and the burn to `plugins/runway/hooks/runway.ts` (FR-009)

## Phase 3: Docs and release

- [x] T009 [P] Update `docs/configuration.md`, `docs/architecture.md` and `plugins/runway/README.md` (FR-010)
- [x] T010 Raise the version to 0.5.0 with `npm run bump-version -- 0.5.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T011 Run every command in `CLAUDE.md`, and check that `types/index.d.ts` and the shape tag did not change (FR-008)
