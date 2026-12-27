---
description: "Tasks for #219: Keep the band still for people who asked for less motion"
---

# Tasks: Keep the band still for people who asked for less motion

**Input**: Design documents from `.specify/specs/219-option-for-less-motion/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). The new tests of the hooks fail before the code is there. No test
on `main` changes.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The option

- [x] T001 [US1] Write tests in `plugins/runway/tests/runway.test.ts` with the option on, on every surface: a prompt
  that takes 3 points, a high recent pace, a reset, and all of them together. The pace and the reset come from a turn,
  from a measure and from another session. Each shows the last state at once and leaves only the timer of 30 seconds.
  That timer still changes the times in the band, and the red `ends in` turns yellow when time passes and the forecast
  is no longer urgent. With the option off, missing or empty, the three animations start as today (FR-002 to
  FR-004, SC-001, SC-002)
- [x] T002 [US1] Add `userConfig.lessMotion` in `plugins/runway/.claude-plugin/plugin.json`, and use it in
  `plugins/runway/hooks/runway.ts` (FR-001 to FR-004)
- [x] T003 [US1] Write `tests/privacy.test.mjs`: no file in `plugins/runway/hooks/` has the word `config` or
  `isMotionReduced`, with capitals or not (FR-005, SC-003)
- [x] T008 [US1] Write `tests/options.test.mjs`: the options that `runway.ts` reads are the ones of `userConfig` in
  `plugin.json`, and `lessMotion` is on or off, with the default off (FR-001, SC-004)

## Phase 2: Docs and release

- [x] T004 [P] Update `README.md`, `plugins/runway/README.md`, `docs/configuration.md`, `docs/architecture.md` and
  `docs/operations.md`, and credit claude-deck in `NOTICE` and `plugins/runway/NOTICE` (FR-006)
- [x] T005 [P] Write `docs/decisions/0023-an-own-option-for-less-motion.md`, and add its line in
  `docs/decisions/README.md` (FR-005)
- [x] T006 Raise the version to 0.17.0 with `npm run bump-version -- 0.17.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T007 Run every command in `CLAUDE.md`, and check that the list of calls that `claude plugin validate` prints has
  no `$.config` (SC-003)
