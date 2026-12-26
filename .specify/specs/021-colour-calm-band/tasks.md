---
description: "Tasks for #21: Give the calm band more colour"
---

# Tasks: Give the calm band more colour

**Input**: Design documents from `.specify/specs/021-colour-calm-band/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). Each test fails before its code is there. A test on `main` that
expects the old style of a calm run changes on purpose: the issue asks for new styles. The expected text of each part
stays. In the bar, the filled cells and the empty green cells next to them become one run.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The styles

- [x] T001 Add `label` and `quiet` to `Style` in `plugins/runway/hooks/lib/view.ts`
- [x] T002 [P] [US1] [US2] Write tests in `tests/limits.test.ts` for the style of each run in a calm, a warning and an
  alert case, and in a calm case that is ahead of the clock (FR-001, FR-002)
- [x] T003 [P] [US1] [US2] Write tests in `tests/context.test.ts` for the same three cases, for bars just under and at
  each limit, for a bar that is larger than the window of now, and for a part that warns only because few prompts are
  left (FR-001, FR-003)
- [x] T004 [P] [US1] [US2] Write tests in `tests/cache.test.ts` for each state (FR-001), and in `tests/meters.test.ts`
  for the cost and the agents (FR-004)
- [x] T005 Change `limits.ts`, `context.ts`, `cache.ts` and `meters.ts` in `plugins/runway/hooks/lib/`

## Phase 2: The colours

- [x] T006 [US1] Write a hooks test in `plugins/runway/tests/runway.test.ts` that reads the colour of each run of a full
  calm band on each surface, and that no run has the warning or the error colour (FR-005, FR-007)
- [x] T007 Change `LOOKS` in `plugins/runway/hooks/runway.ts`

## Phase 3: Docs and release

- [x] T008 [P] Update `docs/configuration.md` and `plugins/runway/README.md` (FR-008)
- [x] T009 Raise the version to 0.4.0 with `npm run bump-version -- 0.4.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T010 Run every command in `CLAUDE.md`. The tests of the text and of the width on `main` pass with the same
  expected text (FR-006, SC-002)
