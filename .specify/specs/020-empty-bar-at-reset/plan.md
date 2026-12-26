# Implementation Plan: Empty the bar in steps when a limit window resets

**Branch**: `feature/20-empty-bar-at-reset` | **Date**: 2026-12-26 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/020-empty-bar-at-reset/spec.md`

## Summary

A pure function compares the limits before and after a new reading and says which bars must empty. `runway.ts` runs the
frames with the function for short animations, and the bar draws the number of cells of the frame.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none; the view does not change, so the shape tag stays
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks, with the test clock
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Performance Goals**: 8 redraws at most for one reset
**Constraints**: the text next to the bar and the width stay; `Box` and `Text` only
**Scale/Scope**: about 60 lines of code

## The change

- `lib/limits.ts`:
  - The number of filled cells of a share becomes a function of its own, which `bar` and the new function use.
  - `type Drain = { kind: string; to: number; cells: number }`: the window, the new share, and the filled cells of the
    old one.
  - `drainsOf(before: Limit[], after: Limit[]): Drain[]`: one entry for each window that started again (research §1) and
    whose old share fills more cells than the new one.
  - `limitPart` takes the number of filled cells to draw, when an animation runs for its window. `bar` then fills that
    many cells. All else in the part comes from the new reading.
- `lib/layout.ts`: `Facts` gets the drains and the frame, and `describe` passes the cells on for each limit. A bar has
  `cells - frame` filled cells, and never fewer than the still bar.
- `runway.ts`: `register` keeps the animation in one object, next to the burn and the pulse. A function at the top of
  the file, next to `setPulse` of #19, compares the limits before and after a change. The three places that bring
  limits call it next to `setPulse`: inside the change of the view, so that the first frame draws with the new
  reading, and only when the counter of #18 has not moved. It has a `try` of its own, so that a timer that fails stops
  neither the pulse nor the save of the limits. A list with an entry starts `play` with the frames of its longest bar.
  For a window of the list, another share, or a reset time that `isSameReset` does not take as the same, ends it: the
  function compares the limits before and after the change for this too (FR-006). `session.start` and `session.end`
  end it too. It starts only while the timer of 30 seconds is there, because `session.start` makes that timer only
  with a person at the prompt.
- Docs: `docs/configuration.md` (the fixed values), `docs/architecture.md` (the timers), `plugins/runway/README.md`,
  `plugins/runway/CHANGELOG.md`.
- Release: minor, `0.7.0`: a new behaviour that breaks nothing.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | The mod only draws. No new request, no new file. |
| II. A missing reading never breaks the band | Met | A limit with no reset time, or a new window name, gives no entry. Tests cover both. |
| III. Small, own code, no dependencies | Met | One pure function more; the timer code of #18 is used again. No option. |
| IV. Every surface, every system | Met | Text only. A hooks test draws a frame on each surface. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover the test for a reset, each frame and each way that the animation ends. Nobody reads the band before the release: the owner approved this on 2026-12-26 (decision record 0019). |

## Project Structure

```text
.specify/specs/020-empty-bar-at-reset/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0019) | The hooks tests on every surface, and CI on the merge commit. The run table says that nobody read the band. |
