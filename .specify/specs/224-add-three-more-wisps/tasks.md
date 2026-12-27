---
description: "Tasks for #224: Add three more wisps and let the person pick one"
---

# Tasks: Add three more wisps and let the person pick one

**Input**: Design documents from `.specify/specs/224-add-three-more-wisps/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). They are written first and fail before the code is there. Of the
present tests, only the ones that SC-004 names change.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The drawings and the scenes

- [x] T001 [US1] [US2] Add tests to `tests/wisp.test.ts`: the tip rows, the size, the shared rows, the eyes and the
  colours of each calm pose, small flame and dot of the four; every dot stays in its cells; no two of the shapes that
  FR-005 names are the same; the element for each value, for a wrong one, for no text and for `constructor` (FR-001 to
  FR-003, FR-005, SC-001)
- [x] T002 [US2] Add tests to `tests/acts.test.ts`: for each new element, each scene of each state, of the costly prompt
  and of the race is the one of water, and only what FR-004 names is that of the element; the start of `asleep` with its
  two calm poses, and the trail of the race, are named one by one (FR-004, SC-002)
- [x] T003 [US1] [US2] Change `plugins/runway/hooks/lib/wisp.ts` and `plugins/runway/hooks/lib/acts.ts` (FR-002 to
  FR-006)

## Phase 2: The option

- [x] T004 [US1] [US2] Add tests to `plugins/runway/tests/runway.test.ts`, on every surface: `calm`, `works`, `agents`
  and the race of each choice, with its colours; each new choice with no room and collapsed; a wrong value, no text and
  `constructor` give the band of `off`. Add a test to `tests/options.test.mjs` for the five choices and the default in
  the manifest. Change the wrong value `fire` of the present test (FR-001, SC-003, SC-004)
- [x] T005 [US1] [US2] Take the element from the option in `plugins/runway/hooks/runway.ts`, and add the choices in
  `plugins/runway/.claude-plugin/plugin.json` (FR-001)

## Phase 3: Picture, docs and release

- [x] T006 [US1] Make `docs/wisps.svg` in `scripts/wisp-picture.mjs`, with its test in `tests/wisp-picture.test.mjs`.
  The two present pictures stay the same (FR-006, FR-007, SC-004)
- [x] T007 [P] Update `docs/wisp.md`, `docs/configuration.md`, `docs/architecture.md`, `plugins/runway/README.md`,
  `README.md`, `CLAUDE.md`, `NOTICE`, `plugins/runway/NOTICE` and `.claude/skills/workflow-common/RELEASE.md` (FR-007)
- [x] T008 Raise the version to 0.19.0 with `npm run bump-version -- 0.19.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T009 Run every command in `CLAUDE.md`
- [x] T010 Look at the four wisps in a hidden full-screen terminal, in a test copy of the mod with made-up figures. This
  is not the band reading of the release, which stays `unsure` (decision record 0020). In the PR, link the picture, name
  what was not seen, and say that the owner has not seen the three new wisps yet (SC-005)
