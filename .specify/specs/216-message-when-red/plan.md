# Implementation Plan: Show a short message when a limit is about to run out

**Branch**: `feature/216-message-when-red` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/216-message-when-red/spec.md`

## Summary

A new pure file finds the red parts, puts them in order and compares them with the windows that had a message. The hooks
module saves the windows and then shows the most urgent message with `$.ui.toast`.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: `$.store`, new key `alerts`: a list of `{ kind, resetsAt }`. The view does not change
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: the store is read for this feature only when a limit is red
**Scale/Scope**: about 200 lines of code

## The change

- `plugins/runway/hooks/lib/alerts.ts` (new):
  - `alertsOf(view, now)`: the red parts as `{ kind, resetsAt, text }`, the most urgent first. A limit with no reset
    date is left out. The context is left out while the view is compacted. The two limits get the same recent readings
    as in `describe` of `layout.ts`: `view.recent` for the 5-hour limit, and none for the 7-day limit.
  - `untold(alerts, saved, now)`: the limits that are not in the saved list. A saved value of another form counts as
    empty.
  - `withTold(saved, alerts, now)`: the new list, by FR-008.
- `plugins/runway/hooks/lib/context.ts`: a refactor that the change needs. `contextPart` works out the share, the
  prompts left and the tone inside itself. This moves to an exported function `contextState(context, pace)`, which
  `contextPart` and `alertsOf` call. The caller of `contextPart`, `layout.ts`, does not change. Reason: the message
  needs the same figures, and a copy of the rules is not allowed (Principle III).
- `plugins/runway/hooks/runway.ts`: `register(on, options)`. One function `warn` does the look: it reads the view and
  the clock, reads the store only when a limit is red, writes the list, sets the mark of the context, and then calls
  `$.ui.toast` with the time of FR-005 ([spec.md](spec.md)). It runs at the moments of FR-006: in a hook after the view
  is written, and at every tick, after `takeNewer` when the tick calls it. No hook waits for it, so that a slow store
  cannot hold an event. It runs only when the option is on and the slow timer runs. The start time of a look that uses
  the store stops a second one, until the first has run for the time of one tick. After that, a new look goes on without
  the store, so there is never more than one open call on the key `alerts`. A look that is late shows and marks nothing,
  and starts no write. It catches every error, and an error of the store on its own, so that the context can still
  speak. One function `forget` clears the mark of the context at the moments of FR-003 and raises a counter. It runs
  after the view is written, so that no look can see the old context with the new counter. Each hook and each tick reads
  the counter at its start and gives it to `warn`, because inside one event the view can be older than the counter of
  now. After its waits, `warn` compares the two: when the counter changed, the look leaves the context alone.
- `plugins/runway/.claude-plugin/plugin.json`: `userConfig.alerts`, a boolean, default `true`.
- `tests/alerts.test.ts` (new) and `plugins/runway/tests/runway.test.ts`: the cases of the spec.
- Docs: `docs/operations.md` (how to turn the messages off), `docs/decisions/0022-a-message-when-a-part-turns-red.md`,
  `README.md`, `plugins/runway/README.md`, `docs/configuration.md`, `docs/architecture.md`, `NOTICE` and
  `plugins/runway/NOTICE`.
- Release: minor, `0.13.0`, with its entry in `plugins/runway/CHANGELOG.md`.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | A toast is not a message to the session: it leaves the transcript and the model untouched. Every hook passes its event on. The store gets window names and times only. |
| II. A missing reading never breaks the band | Met | With no reading there is no red part. Errors are caught, and tests cover a failed message and a failed store. |
| III. Small, own code, no dependencies | Met | The owner asked for the feature and for the option. No second set of limits. No code was copied. |
| IV. Every surface, every system | Met | `$.ui.toast` is in the API for each surface. The band does not change. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each requirement and each failure path of the spec. No test covers two sessions that look at the same instant, or a change of the option. Nobody reads the band before the release: the owner approved this on 2026-12-27 (decision record 0020). |

## Project Structure

```text
.specify/specs/216-message-when-red/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0020) | The hooks tests, and CI on the merge commit. The run table says that nobody read the band. |
