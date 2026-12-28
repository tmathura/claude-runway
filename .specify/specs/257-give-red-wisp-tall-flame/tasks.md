---
description: "Tasks for #257: Give the red wisp a tall flame"
---

# Tasks: Give the red wisp a tall flame

**Input**: Design documents from `.specify/specs/257-give-red-wisp-tall-flame/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). They fail before the drawing changes.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The drawing

- [x] T001 [US1] Change `EXPECTED.red.top` in `tests/wisp.test.ts` and the top row of `POSES.red` in
  `plugins/runway/tests/runway.test.ts`, and see both suites fail on the old drawing (FR-001)
- [x] T002 [US1] Change the two top rows of `drawings.red` in `plugins/runway/hooks/lib/wisp.ts` (FR-001 to FR-004)

## Phase 2: Docs and release

- [x] T003 [US1] Make the pictures again with `scripts/wisp-picture.mjs`, and check in the diff that only the red drawing changed in
  `docs/wisp.svg` and `docs/wisp-states.svg`, and that no other picture changed (FR-003, FR-005, SC-002)
- [x] T004 [P] [US1] Change the top of the red pose in `docs/wisp.md` (FR-005)
- [x] T005 Raise the version to 1.0.1 with `npm run bump-version -- 1.0.1`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T006 Run every command in `CLAUDE.md`
- [x] T007 [US1] Look at the band with a red limit in a hidden full-screen terminal, before the commit: the middle flame is
  taller than the two beside it, and nothing of it is cut off (FR-001)
