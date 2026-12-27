---
description: "Tasks for #215: Add an option to count only workdays in the 7-day pace"
---

# Tasks: Add an option to count only workdays in the 7-day pace

**Input**: Design documents from `.specify/specs/215-count-only-workdays/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). The new tests fail before the code is there. No test on `main`
changes.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The workday time

- [x] T001 [US1] Write `tests/workdays.test.ts` with a fixed time zone whose summer time starts and ends on a workday
  (`Africa/Cairo` in 2026: Friday 24 April and Thursday 29 October): the time inside one day, over a weekend, from and
  to a moment in a weekend, and in the weeks of both changes of summer time; the moment after a workday time that ends
  on a workday, in a weekend and exactly at Friday 24:00; 0 when the end is not after the start; and back from the one
  to the other (FR-001, FR-003, SC-003)
- [x] T002 [US1] Write `plugins/runway/hooks/lib/workdays.ts` (FR-001, FR-003)

## Phase 2: The `7d` part

- [x] T003 [US1] Write tests in the new file for `limitPart` with the option on: the three scenarios of the spec; each
  hour of a weekend with the same share used; a share that rises on a Sunday, where the bar and the colour follow it;
  the start of the forecast at 24 hours of workday time and one minute before; the early rule, also in a week in which
  one tenth is less than 12 hours; red on Friday evening with an end on Monday; an end that moves past the reset; a
  window that starts in the middle of a day, and one that starts in a weekend; a reset more than 7 days away; a reset in
  a weekend, where the part goes; the bar, the start of the forecast and the end in the weeks of both changes of summer
  time; the real time to the reset; and the same `5h` part with the option on and off (FR-002 to FR-006, SC-002, SC-003)
- [x] T004 [US1] Change `plugins/runway/hooks/lib/limits.ts` (FR-002 to FR-007)
- [x] T005 [US1] Write tests in `tests/alerts.test.ts` and `plugins/runway/tests/runway.test.ts`: the option reaches the
  band and the message, and the default is off (FR-007, FR-008, SC-001)
- [x] T006 [US1] Give the option on in `plugins/runway/hooks/lib/layout.ts`, `plugins/runway/hooks/lib/alerts.ts` and
  `plugins/runway/hooks/runway.ts`, and add it in `plugins/runway/.claude-plugin/plugin.json` (FR-001, FR-008)

## Phase 3: Docs and release

- [x] T007 [P] Update `README.md`, `plugins/runway/README.md`, `docs/configuration.md`, `docs/architecture.md` and
  `docs/operations.md`, and credit token-weather-usage in `NOTICE` and `plugins/runway/NOTICE` (FR-009)
- [x] T008 Raise the version to 0.14.0 with `npm run bump-version -- 0.14.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T009 Run every command in `CLAUDE.md`
