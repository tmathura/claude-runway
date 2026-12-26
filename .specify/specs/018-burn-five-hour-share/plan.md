# Implementation Plan: Burn the 5-hour share into its new value after a prompt

**Branch**: `feature/18-burn-five-hour-share` | **Date**: 2026-12-26 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/018-burn-five-hour-share/spec.md`

## Summary

A pure file gives the share of each frame. `runway.ts` runs the frames on a timer of 150 ms, starts them when an answer
raised the share, and cancels them on each event that ends the old state.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none; the view does not change, so the shape tag stays
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks, with the test clock
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Performance Goals**: 6 redraws at most for one prompt. Claude Code draws a band ten times a second at most
**Constraints**: the width stays; `Box` and `Text` only
**Scale/Scope**: about 90 lines of code

## The change

- `lib/burn.ts` (new):
  - `type Burn = { from: number; to: number; frames: number; frame: number }`: the old and the new share, the number of
    frames, and the frame that shows now.
  - `burnOf(before: View, after: View): Burn | null`: takes the old share from the mark of `before`, the new one from
    the mark of `after`, and the rise from `last.fiveHourPoints` of `after` (research §1, §2). No rise of 1 point
    gives `null`.
  - `burnRuns(burn, still: Run): Run[]`: the runs of the share for the frame. `still` is the run of a still band. After
    the last frame it gives `[still]`.
- `lib/format.ts`: the number that the share shows (`Math.min(99, …)`, 100 when used up) moves there from `limits.ts`,
  as the function `shownShare(used)`, so that the old value is rounded in the same way.
- `lib/limits.ts`: `limitPart` gets the burn as its last argument and uses `burnRuns` for a `five_hour` limit whose
  share is `burn.to`.
- `lib/layout.ts`: `Facts` gets `burn: Burn | null`, and `describe` passes it on.
- `lib/view.ts`: `Style` gets `red`, `orange`, `yellow` and `bold`. The first three are the steps of the fire.
- `runway.ts`:
  - `LOOKS` gets the three colour codes of FR-005 and `bold: true`.
  - `play($, frames, show)`: calls `show(0)`, then on `$.clock.every(FRAME_MS)` the next number and a redraw. It cancels
    its timer at `show(frames)`. It gives back the timer, so that the caller can cancel it.
  - `register` keeps `burn` and its timer in two variables. One function there ends both.
  - `turn.complete`, main thread: inside the change of the view, it first ends any animation, also when there is no
    new rise, and then starts the new one, in a `try` (research §6, §7). `update` can run that change again, so each
    run must leave one timer at most. It starts only when the timer of 30 seconds runs, because that one runs only
    with a person at the prompt.
  - `session.start` and `session.end` end the animation. An answer that was still running then starts none (research
    §7).
- Docs: `docs/configuration.md` (the colours, and the fixed values), `docs/architecture.md` (the timer),
  `plugins/runway/README.md` (what the burn means), `plugins/runway/CHANGELOG.md`.
- Release: minor, `0.5.0`: a new behaviour that breaks nothing.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | The mod only draws. No request, no file. |
| II. A missing reading never breaks the band | Met | With no mark or no 5-hour share there is no burn. A test covers it. |
| III. Small, own code, no dependencies | Met | One small file, no dependency, no option. |
| IV. Every surface, every system | Met | Text only. A hooks test draws a frame on each surface. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each frame, each width and each way that an animation ends. Nobody reads the band before the release: the owner approved this on 2026-12-26 (decision record 0019). |

## Project Structure

```text
.specify/specs/018-burn-five-hour-share/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0019) | The hooks tests on every surface, and CI on the merge commit. The run table says that nobody read the band. |
