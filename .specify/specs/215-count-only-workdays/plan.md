# Implementation Plan: Add an option to count only workdays in the 7-day pace

**Branch**: `feature/215-count-only-workdays` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/215-count-only-workdays/spec.md`

## Summary

The pace of the `7d` part gets its time from one place: real time as today, or workday time with the option on. The
forecast goes back from workday time to a real moment.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none. The view does not change
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: the same row with the option off
**Scale/Scope**: about 100 lines of code

## The change

- `plugins/runway/hooks/lib/workdays.ts` (new): `workdayTime(from, to)` and `afterWorkdayTime(from, ms)`. An end at the
  start of a weekend is Monday 00:00. The time is 0 when `to` is not after `from`.
- `plugins/runway/hooks/lib/limits.ts`: `usageOf` gives the time that has passed and the time of the whole window, by
  the option, for the `7d` window only. `averageEnd` gives the pace time until the end, and the real time for the text.
  The rules of 24 hours use the pace time. `limitEnd` and `limitPart` get the option as an argument with the default
  `false`.
- `plugins/runway/hooks/lib/layout.ts`: `Facts` gets the option as an optional field.
  `plugins/runway/hooks/lib/alerts.ts`: the option is an argument with the default `false`. So no present test has to
  change.
- `plugins/runway/hooks/runway.ts`: reads `options.workdays` and gives it on.
- `plugins/runway/.claude-plugin/plugin.json`: `userConfig.workdays`, a boolean, default `false`.
- `tests/workdays.test.ts` (new, with a fixed time zone; it has the cases of `limitPart` with the option on too),
  `tests/alerts.test.ts` and `plugins/runway/tests/runway.test.ts`: the cases of the spec.
- Docs: `README.md`, `plugins/runway/README.md`, `docs/configuration.md`, `docs/architecture.md`, `docs/operations.md`
  (how to turn the option on), `NOTICE` and `plugins/runway/NOTICE`.
- Release: minor, `0.14.0`, with its entry in `plugins/runway/CHANGELOG.md`.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | It reads one option of the mod itself. Nothing more is kept. |
| II. A missing reading never breaks the band | Met | With no reset time the part draws as today. A missing option counts as off. |
| III. Small, own code, no dependencies | Met | "Why an option" in the spec gives the reason. One switch. No code was copied. |
| IV. Every surface, every system | Met | The part has the same texts. The local time comes from the language, on each system. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each case of the spec. Nobody reads the band before the release: the owner approved this on 2026-12-27 (decision record 0020). |

## Project Structure

```text
.specify/specs/215-count-only-workdays/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0020) | The hooks tests, and CI on the merge commit. The run table says that nobody read the band. |
