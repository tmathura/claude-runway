# Implementation Plan: Show the recent pace of the 5-hour limit in the band

**Branch**: `feature/17-show-recent-five-hour-pace` | **Date**: 2026-12-26 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/017-show-recent-five-hour-pace/spec.md`

## Summary

The view keeps the latest 5-hour readings. The forecast of the `5h` part takes the sooner of two ends:
the one from the average pace, as today, and the one from these readings. The text and the width rules do not change.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: `$.state` for the view (shape tag `view-4`)
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: watch only; the timer stays at 30 seconds and adds no reading
**Scale/Scope**: about 60 lines of code

## The change

- `types/index.d.ts`: `ShareReading` (`at: number`, `percentUsed: number`, `resetsAt: string`), and `View` gets
  `recent: ShareReading[]`.
- `lib/view.ts`:
  - `EMPTY` has an empty `recent`. `withClear` keeps it.
  - One helper gives the new list from the old one, the new limits and their time (FR-001, FR-002). It takes the
    `five_hour` limit. With none, or with a reset time that is not a date, the list stays. Otherwise it drops the
    readings that are not earlier than the new one or are more than the span older than it. When a reading that is
    left is of a later window, the new one stays out. Otherwise it drops the readings of an earlier window. Then it
    adds the new one, unless a reading that is left has a higher share.
  - `withOwnLimits` uses it with the time of the event. `withSaved` and `withNewer` use it with the time of the
    record, when that one is usable.
- `lib/limits.ts`:
  - The constants for the span and the smallest gap (FR-001, FR-003), and the test for the same window (research §2).
    `lib/view.ts` imports the span and that test.
  - A function gives the end from the recent pace (FR-003).
  - An exported pure function `limitEnd(limit, recent, now)` gives the shown end as `{ endsIn, isRecent, isAlert }`,
    or `null` when there is none (FR-004, FR-007). `isRecent` is true when the recent pace gave the sooner end.
    `limitPart(limit, recent, now)` takes its tone and its `ends in` from it.
- `lib/layout.ts`: `describe` gives `view.recent` to the `5h` part, and an empty list to the `7d` part.
- `runway.ts`: only the shape tag. Claude Code gives a new tag an empty view, so no old view is read.
- Docs: `docs/configuration.md` ("What the mod keeps", "Fixed values"), `docs/architecture.md` ("State"), and in
  `plugins/runway/` the `README.md` ("The limit bar", "The states", "Privacy") and the `CHANGELOG.md`.
- A decision record for the releases that the owner publishes with no band reading.
- Release: minor, `0.3.0`, because the band shows a new warning and nothing breaks.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | No event changes. The list holds times, shares and reset times only, in the session's memory. |
| II. A missing reading never breaks the band | Met | Tests with no reading, one reading, no reset time and a clock that was set back. |
| III. Small, own code, no dependencies | Met | No dependency and no new file in the mod. |
| IV. Every surface, every system | Met | The drawing does not change. |
| V. Tested, including failure paths | Not met, for the release run only | `tests/limits.test.ts`, `tests/view.test.ts`, `tests/layout.test.ts` and the hooks tests have each scenario and edge case. Nobody reads the band before the release: the owner approved this on 2026-12-26 for this backlog. |

## Project Structure

```text
.specify/specs/017-show-recent-five-hour-pace/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0019) | The hooks tests on every surface, and CI on the merge commit. The run table says that nobody read the band. |
