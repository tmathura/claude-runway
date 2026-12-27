---
description: "Tasks for #214: Show the share that the 7-day limit reaches at its reset"
---

# Tasks: Show the share that the 7-day limit reaches at its reset

**Input**: Design documents from `.specify/specs/214-show-share-at-reset/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). The tests of the figure fail before the code is there. No test on
`main` changes its expected result (SC-003).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The figure

- [x] T001 [US1] Write tests in `tests/limits.test.ts`: halfway with 30% used gives a dim `~60% at reset`; `ends in` and the
  figure never come together; both start values, just before and at the value; no reset time; a pace
  over 100% before the start, with neither text; a share just under 100%; 90% used in yellow; a limit that is
  reached; no figure for the 5-hour limit (FR-001 to FR-004)
- [x] T002 [US1] Write tests in `tests/layout.test.ts`: at each width from 1 to 200, the row has the same parts with and
  without the figure and never is wider than the band; the figure shows when it fits exactly and not one column
  earlier; it shows after other parts went, when there is room; it shows with no width given (FR-005, SC-002)
- [x] T003 [US1] Add `extra` to `Part` in `plugins/runway/hooks/lib/view.ts`, and work it out in
  `plugins/runway/hooks/lib/limits.ts` (FR-001 to FR-004, FR-006)
- [x] T004 [US1] Add the extra text in `arrange` in `plugins/runway/hooks/lib/layout.ts` (FR-005)
- [x] T005 [US1] Write a test in `plugins/runway/tests/runway.test.ts`: the figure draws dim on each surface (FR-004)

## Phase 2: Docs and release

- [x] T006 [P] Update `README.md` and `plugins/runway/README.md` (also the example band in both),
  `docs/configuration.md` and `docs/architecture.md`, and credit token-weather-usage
  and claude-deck in `NOTICE` and `plugins/runway/NOTICE` (FR-007)
- [x] T007 Raise the version to 0.11.0 with `npm run bump-version -- 0.11.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T008 Run every command in `CLAUDE.md`
