# Implementation Plan: Wait longer before the 7-day forecast warns

**Branch**: `feature/213-wait-longer-7-day-forecast` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/213-wait-longer-7-day-forecast/spec.md`

## Summary

Each limit window gets its own start values for the forecast. Before them, only an end that would turn the part red
counts. The change is in one function and one table of values.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none; the view does not change, so the shape tag stays
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: no option; the `5h` part stays the same
**Scale/Scope**: about 10 lines of code

## The change

- `plugins/runway/hooks/lib/limits.ts`: the type `Window` gets the two start values, as the share of the window that has
  passed and the share used. The table `WINDOWS` gives them: for `five_hour` the present `MIN_ELAPSED` and `MIN_USED`,
  for `seven_day` the values of [research.md](research.md) §1. `averageEnd` keeps its present checks as the lowest
  start. Then it gives an end when the start values of the window are reached, or when the end is within the window's
  `alertWithin`. No other function changes: the tone and the text follow from the end.
- `tests/limits.test.ts`: new tests only.
- Docs: the fixed values in `docs/configuration.md`, and "The limit bar" and "The states" in `plugins/runway/README.md`.
- `NOTICE` and `plugins/runway/NOTICE`: the start values come from token-weather-usage.
- Release: minor, `0.8.0` ([research.md](research.md) §3), with its entry in `plugins/runway/CHANGELOG.md`.
- `docs/decisions/0020-*.md`: the owner's decision to publish the releases of #211 to #224 without a band reading. It is
  no part of this feature. This is the first ticket of that run.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | No hook and no reading changes. |
| II. A missing reading never breaks the band | Met | A limit with no reset time has no forecast. The tests of a missing reading stay. |
| III. Small, own code, no dependencies | Met | No dependency, no option, no new file of code. The idea is credited in `NOTICE`. |
| IV. Every surface, every system | Met | The tree does not change. The hooks tests draw the band on each surface. |
| V. Tested, including failure paths | Not met, for the release run only | Tests check both sides of each new value. Nobody reads the band before the release: the owner approved this on 2026-12-27 (decision record 0020). |

## Project Structure

```text
.specify/specs/213-wait-longer-7-day-forecast/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0020) | The hooks tests on every surface, and CI on the merge commit. The run table says that nobody read the band. |
