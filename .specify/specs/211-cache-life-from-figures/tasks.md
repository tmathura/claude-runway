---
description: "Tasks for #211: Take the life of the prompt cache from the reported figures"
---

# Tasks: Take the life of the prompt cache from the reported figures

**Input**: Design documents from `.specify/specs/211-cache-life-from-figures/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). The tests of a named life fail before the code is there. No test on
`main` changes its expected result (SC-002).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The life in the view

- [x] T001 [US1] [US2] Write tests in `tests/view.test.ts` for the life after a turn: only 5-minute writes, only 1-hour
  writes, both kinds, both counts zero, no counts, one count absent, negative or no number, a turn with no token
  counts at all, and a 5-minute write in a turn whose other counts are wrong. The first three and the last one replace a
  life that was seen before. In all other cases it stays (FR-002, FR-003)
- [x] T002 [US2] Write tests in `tests/view.test.ts` that the life stays after `/clear` (a resume uses the same
  change), a compaction and a turn of another model that names no life (FR-005)
- [x] T003 [US1] [US2] Add the field to `plugins/runway/types/index.d.ts` and to `plugins/runway/hooks/lib/view.ts`, and set
  the shape tag in `plugins/runway/hooks/runway.ts` to `view-5`. `withClear` keeps the field. Give `FULL` in
  `tests/layout.test.ts` the new field (FR-002, FR-003, FR-005)

## Phase 2: The part

- [x] T004 [US1] [US2] Write tests in `tests/cache.test.ts`: a named life wins over the guess on both kinds of account, no
  life gives the guess, and both sides of one sixth and of the end of a 5-minute life on an account with limits, and
  its text at the time of the answer and one millisecond later (FR-001, FR-004, FR-006, SC-001)
- [x] T005 [US1] Write hooks tests in `plugins/runway/tests/runway.test.ts`: an answer with 5-minute writes on an account
  with limits shows `cache 5m` in the band, and the next answer that only reads keeps the life (SC-001)
- [x] T006 [US1] [US2] Use the life in `plugins/runway/hooks/lib/cache.ts` and pass it in
  `plugins/runway/hooks/lib/layout.ts` (FR-001, FR-004, FR-007)

## Phase 3: Docs and release

- [x] T007 [P] Update `docs/configuration.md` and `plugins/runway/README.md` (FR-008), and the shape tag in
  `docs/architecture.md`
- [x] T008 Raise the version to 0.9.0 with `npm run bump-version -- 0.9.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T009 Run every command in `CLAUDE.md`
