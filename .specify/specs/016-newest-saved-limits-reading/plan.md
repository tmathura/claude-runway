# Implementation Plan: Show the newest saved limits reading in every open session

**Branch**: `feature/16-newest-saved-limits-reading` | **Date**: 2026-12-25 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/016-newest-saved-limits-reading/spec.md`

## Summary

The saved limits get the time of the event that brought them. The 30-second timer, which today only draws the band
again, also reads the record and takes a newer one. Two times in the view (research §1) tell which reading is newer and
whose it is. The comparison is in pure functions in `lib/view.ts`; `runway.ts` only reads, calls them and writes.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: `$.state` for the view (shape tag `view-3`); `$.store`, key `limits`, for `{ at, limits }`
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Performance Goals**: one read of the store for each tick at most, and no write by an idle session
**Constraints**: watch only; the timer stays at 30 seconds
**Scale/Scope**: about 60 lines of code

## The change

- `types/index.d.ts`: `View` gets `limitsAt: number | null` and `ownAt: number | null`.
- `lib/view.ts`:
  - `EMPTY` has both times as `null`. `withClear` keeps both.
  - `savedAt(saved, now)`: the time of a record, or `null` when it is absent, no number, or later than now. `now` is
    the clock just after the read of the record, never the time of the event.
  - `withSaved` (start, as today) also sets `limitsAt` from the record. It takes none when the last own limits of the
    session were an empty list.
  - `withNewer(view, saved, now)` (tick): returns the same view when the record has no time, is not later than
    `limitsAt` (a `limitsAt` later than now counts as none), or has no limit whose reset is ahead, and when the last
    own limits of the session were an empty list. Otherwise the limits of the record, with `limitsAt`.
  - `withMeasure(view, reading, now)`: a measure that names `rateLimits` and has a usable list sets the limits and
    both times. Another one sets the limits only while `limitsAt` equals `ownAt` and the last own limits were no empty
    list, and sets no time.
  - `withStart`: limits of the start replace those of the saved record, and set both times to `null`. This holds
    although the start names no `rateLimits`.
  - `withTurn`: a turn with token counts above zero and a usable list (one with a limit that can be read, or an empty
    one) sets the limits and both times. Any other turn is handled as a measure that does not name `rateLimits`.
- `runway.ts`:
  - The end of a turn reads the clock before every other call.
  - `follow` gets the time of the event. It takes the view before and after its own change inside the update, and
    decides from these two what it saves or deletes. It saves only when its change set `ownAt` to that time, so the
    event brought limits. It reads the record, then the clock, and does not save when `savedAt` of the record is later
    than the event, or when a later event of this session brought limits since: that one saves or deletes for itself.
    A variable in `register` holds the time of the last event that brought limits, because a read of the view inside
    one event shows one moment only (research §4). The event that took the limits away deletes the record, unless
    `savedAt` of the record is later than the event. It does not look at the view again (research §4). After a save it
    notes that this session saved since the last tick.
  - The tick reads the record, unless the session saved since the last tick, and updates the view only when
    `withNewer` gives another view. Then it asks for a new draw, because the draw of the tick came before the read.
  - The shape tag is `view-3`.
- Docs: `docs/configuration.md` ("What the mod keeps"), `docs/architecture.md` (both diagrams of events and "State"),
  the mod's `README.md` ("What the figures are") and `CHANGELOG.md`, both in `plugins/runway/`.
- Release: minor, `0.2.0`, because the band shows something new and nothing breaks.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | No event changes. The record holds a time, shares, reset times and window names only. |
| II. A missing reading never breaks the band | Met | Tests with a record that is no reading, has no time, or has a time in the future. A store that fails on a tick changes nothing. |
| III. Small, own code, no dependencies | Met | No dependency and no new file in the mod. |
| IV. Every surface, every system | Met | The drawing does not change. |
| V. Tested, including failure paths | Met | `tests/view.test.ts` and `plugins/runway/tests/runway.test.ts` have each acceptance scenario and edge case. The release run follows the merge. |

No principle is "not met".

## Project Structure

```text
.specify/specs/016-newest-saved-limits-reading/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

The code stays in the files that are there: `plugins/runway/types/index.d.ts`, `plugins/runway/hooks/lib/view.ts`,
`plugins/runway/hooks/runway.ts`.

## Complexity Tracking

None.
