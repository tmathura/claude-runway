---
description: "Tasks for #217: Say what to do when the cache is cold and the context is large"
---

# Tasks: Say what to do when the cache is cold and the context is large

**Input**: Design documents from `.specify/specs/217-hint-for-cold-cache/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). The tests of the hint fail before the code is there. The issue names
the two tests on `main` that can change.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The hint

- [x] T001 [US1] Write tests in `tests/cache.test.ts`: a cold cache with 289,000 tokens gives the dim hint; 99,999 and
  100,000 tokens; an unknown size; and no hint for a warm cache, a running turn, a changed model and a compacted
  session, each with 289,000 tokens (FR-001 to FR-003, SC-001)
- [x] T002 [US1] Write tests in `tests/layout.test.ts`: at each width from 1 to 200, the row without the hint is the row
  of today, and it never is wider than the band; the hint shows when it fits exactly and not one column earlier;
  with room for only one extra text, the share at the reset shows; and with made-up parts, a short text shows when the
  one before it has no room (FR-004, SC-002)
- [x] T003 [US1] Add the hint in `plugins/runway/hooks/lib/cache.ts` (FR-001 to FR-003, FR-005)
- [x] T004 [US1] Add each extra text on its own, from the end of `DROP_ORDER`, in `arrange` in
  `plugins/runway/hooks/lib/layout.ts` (FR-004)
- [x] T005 [US1] Write a test in `plugins/runway/tests/runway.test.ts`: the hint draws dim on each surface (FR-003)

## Phase 2: Docs and release

- [x] T006 [P] Update `plugins/runway/README.md`, `docs/configuration.md` and `docs/architecture.md`, and credit
  token-weather-usage in `NOTICE` and `plugins/runway/NOTICE` (FR-006). The README says that a narrow band can
  leave the hint out
- [x] T007 Raise the version to 0.12.0 with `npm run bump-version -- 0.12.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T008 Run every command in `CLAUDE.md`
