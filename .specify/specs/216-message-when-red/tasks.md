---
description: "Tasks for #216: Show a short message when a limit is about to run out"
---

# Tasks: Show a short message when a limit is about to run out

**Input**: Design documents from `.specify/specs/216-message-when-red/`
**Prerequisites**: plan.md, spec.md, research.md

**Tests**: required by the constitution (Principle V). The new tests fail before the code is there. No test on `main`
changes.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: The pure file

- [x] T001 [US1] [US2] Write tests in `tests/alerts.test.ts`: the text of each kind of message, with 3, 2, 1 and 0
  prompts left and with more than 3; the 5-hour pace is not used for a 7-day limit that resets at the same time; two
  accounts with the same window name; no alert for yellow, for no reading and for a limit with no reset date; the order
  of FR-004, also with two reached limits; the context left out after a compaction; a told window, one with a reset time
  some seconds apart, a new window, a saved value of a wrong form, and an entry just before and just after the limit of
  FR-008 (FR-001, FR-002, FR-004, FR-005, FR-008)
- [x] T002 [US1] [US2] Move the figures of the context into `contextState` in `plugins/runway/hooks/lib/context.ts`, and
  write `plugins/runway/hooks/lib/alerts.ts` (FR-001, FR-002, FR-004, FR-005, FR-008)

## Phase 2: The hooks

- [x] T003 [US1] Write tests in `plugins/runway/tests/runway.test.ts`: one message for a red limit, with the time of
  FR-005 and no other option of the API; none for more readings (ten in two sessions), for a part that turns yellow and
  red again, for a second session and for a saved reading at the start whose window had its message; one for a saved
  reading at the start whose window had none; one again for a new window; one at a tick when the forecast starts, also
  at the first tick after a saved reading; two parts at once; two events at once in one session; a red part that has no
  room in the band; none with no person at the prompt; a message that fails, for a limit and for the context, with no
  second try at the next tick; a store that fails, also with a red context; and a store that never answers, with a
  message of the context at a later look, also while a limit stays red; and a read and a write that answer late (FR-002,
  FR-004 to FR-006, FR-008, FR-009, SC-001, SC-003)
- [x] T004 [US2] Write tests in the same file: one message for a red context; none while it stays red or turns red
  again, right after a compaction, or after a compaction that was not applied or was a subagent's; one again after a
  compaction with an answer, after `/clear`, after a resume and after a new start; a `/clear` and a compaction while the
  mod looks, and a look that starts while the view of the `/clear` or the compaction is written (FR-003)
- [x] T005 [US3] Write tests in the same file: with the option off there is no message and no key `alerts`, and the rows
  are the same as with the option on (FR-007, SC-002)
- [x] T006 [US1] [US2] [US3] Add `warn` in `plugins/runway/hooks/runway.ts` and the option in
  `plugins/runway/.claude-plugin/plugin.json` (FR-003, FR-005 to FR-007, FR-009)

## Phase 3: Docs and release

- [x] T007 [P] Write `docs/decisions/0022-a-message-when-a-part-turns-red.md`, and update `README.md`,
  `plugins/runway/README.md`, `docs/configuration.md`, `docs/architecture.md`, `docs/operations.md`, and the credit for
  claude-deck in `NOTICE` and `plugins/runway/NOTICE` (FR-010)
- [x] T008 Raise the version to 0.13.0 with `npm run bump-version -- 0.13.0`, and add the entry in
  `plugins/runway/CHANGELOG.md`
- [x] T009 Run every command in `CLAUDE.md`
- [x] T010 [US1] Look at a real message: a small test mod outside the repo calls `$.ui.toast` with the texts and the
  time of FR-005, in a session whose terminal text a script reads, with no screenshot and no real limits. Each text must
  show whole and go away. This is not the band reading of a release. Name in the PR the surfaces and the version on
  which nobody has seen a message (FR-005)
