# Implementation Plan: Pulse the recent pace figure while the pace is high

**Branch**: `feature/19-pulse-recent-pace-figure` | **Date**: 2026-12-26 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/019-pulse-recent-pace-figure/spec.md`

## Summary

A pure function says for how many steps the pace stays high after a reading. `runway.ts` runs that many steps with the
function for short animations, and every second step draws `ends in` dim.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none; the view does not change, so the shape tag stays
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks, with the test clock
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Performance Goals**: 40 redraws a minute while the pace is high, for 2 minutes at most after a reading
**Constraints**: the text and the width stay; `Box` and `Text` only
**Scale/Scope**: about 50 lines of code

## The change

- `lib/limits.ts`:
  - `PULSE_MS`, 1.5 seconds, and the 2 minutes as constants.
  - `pulseSteps(limits, recent, now): number`: the number of steps from `now` on for which `limitEnd` of the `five_hour`
    limit says recent and alert, and the newest reading is less than 2 minutes old. 0 means no pulse.
  - `limitPart` takes the fact that the present step is a dim one. Then the run of `ends in` has the style `dim`, but
    only while the pace is high at that moment (research §4). The tone of the part does not change, so the order of
    the parts stays.
- `lib/layout.ts`: `Facts` gets the same fact, and `describe` passes it on for the 5-hour limit.
- `runway.ts`:
  - `play` from #18 gets the time between two frames as an argument.
  - `register` keeps the pulse in one object, with its timer and the fact that the present step is dim.
  - One function at the top of the file gets that object and the view before and after a change: no step left ends the
    pulse, and a new newest reading starts it again. The steps count from the later one of the event and the newest
    reading (research §4). It stands at the top, because Claude Code hands `$` only to such functions. The three
    places that bring limits call it inside the change of the view, in a `try`, as the burn does: `session.measure`,
    `turn.complete` and the look for a newer saved reading.
  - `session.start` and `session.end` end the pulse, next to the burn. An event that was still running then leaves the
    pulse alone: it compares the counter of #18 before its first wait and in the change. The tick hands `takeNewer`
    the change to make, as `follow` gets one, so that this change can see the counter and the pulse. The change of the
    view that brings the new reading starts the pulse, at once. It does not wait for the next tick. It does so only
    while the timer of 30 seconds is there, because `session.start` makes that timer only with a person at the prompt.
- Docs: `docs/configuration.md` (the colours and the fixed values), `docs/architecture.md` (the timers),
  `plugins/runway/README.md`, `plugins/runway/CHANGELOG.md`.
- Release: minor, `0.6.0`: a new behaviour that breaks nothing.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | The mod only draws. No new request, no new file. |
| II. A missing reading never breaks the band | Met | With no 5-hour limit or no readings there are 0 steps. A test covers it. |
| III. Small, own code, no dependencies | Met | One pure function more; the timer code of #18 is used again. No option. |
| IV. Every surface, every system | Met | Only the style of a text changes. A hooks test draws a dim step on each surface. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each way that a pulse starts and ends. Nobody reads the band before the release: the owner approved this on 2026-12-26 (decision record 0019). |

## Project Structure

```text
.specify/specs/019-pulse-recent-pace-figure/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0019) | The hooks tests on every surface, and CI on the merge commit. The run table says that nobody read the band. |
