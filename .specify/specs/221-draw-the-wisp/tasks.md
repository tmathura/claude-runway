---
description: "Tasks for #221: Set the drawing standard and draw the wisp"
---

# Tasks: Set the drawing standard and draw the wisp

**Input**: Design documents from `.specify/specs/221-draw-the-wisp/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). They fail before the code is there. No test on `main` changes.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The drawings

- [x] T001 [US2] Write tests in `tests/wisp.test.ts`: each drawing has, by its name, its size, its eye height, its top
  two rows (research.md §2) and its colours (§4), a drawing that the test does not name fails, and each follows the rule
  of two colours; the characters and colours that the function gives, read back into dots, are the dots of the drawing,
  for every drawing and for each of the 16 ways to fill a cell, with an empty and with a coloured rest; the check
  refuses the drawing of the issue, a cell with three colours, a row of another length, an odd size and an unknown dot,
  and names the place; an empty cell is a space; a cell with an empty dot has no background; the seven poses differ when
  the body and the light part count as the same; and the tip moves one dot (FR-002 to FR-004, SC-001)
- [x] T002 [US2] Write `plugins/runway/hooks/lib/wisp.ts` (FR-002 to FR-004, FR-006)

## Phase 2: The picture

- [x] T003 [US1] Write tests in `tests/wisp-picture.test.mjs`: `docs/wisp.svg` is the same as the picture made from the
  drawings, and it has every drawing by name on both backgrounds (FR-005, SC-002)
- [x] T004 [US1] Write `scripts/wisp-picture.mjs` and make `docs/wisp.svg` with it (FR-005)

## Phase 3: Docs and release

- [x] T005 [P] Write `docs/wisp.md`, link to it from `docs/architecture.md`, name the script in `CLAUDE.md`, and update
  `NOTICE` and `plugins/runway/NOTICE` (FR-001, FR-007)
- [x] T006 Raise the version to 0.15.1 with `npm run bump-version -- 0.15.1`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T007 Run every command in `CLAUDE.md`
- [x] T008 Compare the dots and the colours of each drawing with research.md §2 and §4, look at the picture on both
  backgrounds, and link to it in the PR
