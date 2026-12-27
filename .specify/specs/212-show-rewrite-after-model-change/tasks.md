---
description: "Tasks for #212: Show the size of the rewrite after a model change"
---

# Tasks: Show the size of the rewrite after a model change

**Input**: Design documents from `.specify/specs/212-show-rewrite-after-model-change/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). The tests of the size fail before the code is there. Two tests on
`main` change on purpose, as the issue says (SC-002).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The part

- [x] T001 [US1] In `tests/cache.test.ts`, change the expected text of "another model than the one that wrote the cache
  warns" and of the model change in "the states that warn are one run in their colour" (FR-001, FR-003)
- [x] T002 [US1] Write tests in `tests/cache.test.ts`: 412,000 tokens show `412k to rewrite`; no count and zero show
  `cache: model changed` only; the model before gets its countdown back; a changed model with a cache past its life
  shows the model change in yellow, with the size (FR-001, FR-002, FR-003, SC-001)
- [x] T003 [US1] Write a test in `tests/layout.test.ts`: with a changed model and a filled view where no other part
  warns, the row fits in 80 columns and its `cache` part has the full text with the size (FR-001)
- [x] T004 [US1] Use the size in both states in `plugins/runway/hooks/lib/cache.ts` (FR-001 to FR-004)

## Phase 2: Docs and release

- [x] T005 [P] Update the states in `plugins/runway/README.md` (FR-005)
- [x] T006 Raise the version to 0.10.0 with `npm run bump-version -- 0.10.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T007 Run every command in `CLAUDE.md`
