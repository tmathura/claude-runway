---
description: "Tasks for #218: Show the details of a part when the pointer is on it"
---

# Tasks: Show the details of a part when the pointer is on it

**Input**: Design documents from `.specify/specs/218-details-on-hover/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). The new tests fail before the code is there. The issue names the
tests on `main` that can change.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The texts

- [x] T001 [US1] Write tests in `tests/format.test.ts` for the clock time, today, on another day and some seconds before
  a full minute; in `tests/limits.test.ts`, `tests/cache.test.ts` and `tests/meters.test.ts` for each line, for each
  missing reading and for each edge case of the spec, such as a running turn with the same and with another model; and
  in `tests/layout.test.ts` that the details change neither the width nor the row, and where a card is at each edge of
  the band and in a band that is narrower than a line (FR-001, FR-003, FR-005, FR-006)
- [x] T002 [US1] Add the details in `plugins/runway/hooks/lib/view.ts`, `format.ts`, `limits.ts`, `cache.ts` and
  `meters.ts` in the same folder, and the place of a card in `layout.ts` (FR-001, FR-003, FR-005, FR-006)

## Phase 2: The card

- [x] T003 [US1] Write tests in `plugins/runway/tests/runway.test.ts` of the tree on each surface: the card is hidden,
  is above the row, has its lines one below the other, has the `hover` that shows it and is in the `Box` of its part; a
  part with no details has no card; and the row without the cards is the same as before (FR-002 to FR-005, SC-001)
- [x] T004 [US1] Draw the card in `plugins/runway/hooks/runway.ts` (FR-002 to FR-004)

## Phase 3: Docs and release

- [x] T005 [P] Update `README.md`, `plugins/runway/README.md`, `docs/architecture.md` and `docs/configuration.md`, and
  credit token-weather-usage in `NOTICE` and `plugins/runway/NOTICE` (FR-007)
- [x] T006 Raise the version to 0.15.0 with `npm run bump-version -- 0.15.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T007 Run every command in `CLAUDE.md`
- [x] T008 Put the table of the surfaces in the PR, and say there and in `plugins/runway/README.md` that nobody has seen
  the card in the desktop app (SC-002)
