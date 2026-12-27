# Implementation Plan: Show the details of a part when the pointer is on it

**Branch**: `feature/218-details-on-hover` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/218-details-on-hover/spec.md`

## Summary

Each part can carry lines of details. The hooks module draws such a part as a `Box` with a key, and in it a hidden card
that the surface shows while the pointer is on the part.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none. The view does not change
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: the row stays the same
**Scale/Scope**: about 90 lines of code

## The change

- `plugins/runway/hooks/lib/view.ts`: `Part` gets `details?: string[]`.
- `plugins/runway/hooks/lib/format.ts`: `clock(at, now)`, the clock time, with the day when it is not today.
- `plugins/runway/hooks/lib/limits.ts`: `Resets Thu 14:05`, and `At this pace it ends at 13:10, before the reset` or
  `At this pace about 70% is used at the reset` (`7d` only).
- `plugins/runway/hooks/lib/cache.ts`: `Goes cold at 14:05`, and `At the last count, 85% came from the cache` (an
  interrupted turn brings no count, and the one from before stands).
- `plugins/runway/hooks/lib/meters.ts`: `+$0.58: the cost of the last prompt`, or on an account with limits `+$0.58:
  what the API would charge for the last prompt`; and `+1.5% 5h: how far the 5-hour limit moved since the end of an
  earlier prompt, with the use of other sessions` (one line).
- `plugins/runway/hooks/lib/layout.ts`: the width of a card and its place in the band ([research.md](research.md) §2).
- `plugins/runway/hooks/runway.ts`: a part with details is a `Box` with its id as the key, its texts, and the card. The
  card is `position: "absolute"`, `bottom: 1`, `left` and `width` from `layout.ts`, `flexDirection: "column"`,
  `backgroundColor: "userMessageBackground"`, `display: "none"` and `hover: { display: "flex" }`.
- `tests/format.test.ts`, `tests/limits.test.ts`, `tests/cache.test.ts`, `tests/meters.test.ts`, `tests/layout.test.ts`
  and `plugins/runway/tests/runway.test.ts`: the cases of the spec. The tests in
  `runway.test.ts` that read all texts of the band leave out the cards, as the issue allows. No other test on `main`
  changes.
- Docs: `README.md`, `plugins/runway/README.md`, `docs/architecture.md`, `docs/configuration.md`, `NOTICE` and
  `plugins/runway/NOTICE`.
- Release: minor, `0.15.0`, with its entry in `plugins/runway/CHANGELOG.md`.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | The surface shows the card. No hook runs, and nothing more is read or kept. |
| II. A missing reading never breaks the band | Met | A detail with no reading has no line, and tests cover it. |
| III. Small, own code, no dependencies | Met | The owner asked for the cards. No option. No code was copied. |
| IV. Every surface, every system | Met | One tree of `Box` and `Text`. Where the card cannot show, the row is as today. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each case of the spec. Nobody reads the band before the release: the owner approved this on 2026-12-27 (decision record 0020). |

## Project Structure

```text
.specify/specs/218-details-on-hover/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0020) | The hooks tests, and CI on the merge commit. The run table says that nobody read the band. |
