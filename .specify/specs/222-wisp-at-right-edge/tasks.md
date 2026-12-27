---
description: "Tasks for #222: Show the wisp at the right edge of the band"
---

# Tasks: Show the wisp at the right edge of the band

**Input**: Design documents from `.specify/specs/222-wisp-at-right-edge/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). They fail before the code is there. The present tests stay
(SC-001).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The grid

- [x] T001 [US1] [US2] Write tests in `tests/grid.test.ts`: 3 rows of the full width; the text in the middle row from
  the left; the drawing in the last 10 columns; a dot of the wisp over a text, and the text next to it stays; the parts
  keep their looks; the rules of the place, with both sides of each limit; a number of rows or columns that is not
  known; a figure that gets longer and shorter; and the extra texts beside the wisp (FR-002 to FR-005)
- [x] T002 [US1] [US2] Write `plugins/runway/hooks/lib/grid.ts`, with the exports that it needs from `layout.ts` and
  `wisp.ts` (FR-002 to FR-005)

## Phase 2: The band

- [x] T003 [US1] [US2] Write tests in `plugins/runway/tests/runway.test.ts`, on each surface: the option on, off and
  wrong; too few rows; too few columns; a collapsed band; a survey; no reading at all; a part that has no room, so that
  no wisp shows; the memory of each surface between two draws; a failure; the width of each box in a row; the card of a
  part with the wisp, with one line that fits beside the wisp and one that does not; and each width from 1 to 200 in the
  terminal, with the option on and off (FR-001 to FR-008, SC-001 to SC-003)
- [x] T004 [US1] [US2] Draw the wisp in `plugins/runway/hooks/runway.ts`, and add the option in
  `plugins/runway/.claude-plugin/plugin.json` (FR-001 to FR-008)

## Phase 3: Docs and release

- [x] T005 [P] Update `README.md`, `plugins/runway/README.md`, `docs/configuration.md`, `docs/architecture.md`,
  `docs/operations.md`, `docs/wisp.md` and step 3 of the release run in `.claude/skills/workflow-common/RELEASE.md`
  (FR-009)
- [x] T006 Raise the version to 0.16.0 with `npm run bump-version -- 0.16.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T007 Run every command in `CLAUDE.md`
- [x] T008 Look at the wisp and at a card in a hidden full-screen terminal, with room for the card in one line, without
  that room, and with no room for the wisp, and name the surfaces that nobody has seen in the PR (SC-004)
