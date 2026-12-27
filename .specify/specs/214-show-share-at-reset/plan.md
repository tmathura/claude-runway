# Implementation Plan: Show the share that the 7-day limit reaches at its reset

**Branch**: `feature/214-show-share-at-reset` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/214-show-share-at-reset/spec.md`

## Summary

`limitPart` works out the figure for the 7-day limit and gives it as an extra text of the part. `arrange` adds the extra
text when the row has room for it.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none. The view does not change
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: one row at 80 columns
**Scale/Scope**: about 20 lines of code

## The change

- `plugins/runway/hooks/lib/view.ts`: a `Part` can have one more field, `extra`, with one `Run`.
- `plugins/runway/hooks/lib/limits.ts`: the 7-day part gets `extra` when the limit is not reached, `ends in` does not
  show, the start of the 7-day forecast is over, and the share at the reset is below 100%.
- `plugins/runway/hooks/lib/layout.ts`: `arrange` puts the extra text at the end of its part, after the parts are chosen,
  when the row then still fits. With no width given it always does.
- `tests/limits.test.ts`, `tests/layout.test.ts`, `plugins/runway/tests/runway.test.ts`: new cases.
- Docs: `README.md` and `plugins/runway/README.md` (also the example band in both),
  `docs/configuration.md`, `docs/architecture.md` (the narrow row), `NOTICE` and `plugins/runway/NOTICE`.
- Release: minor, `0.11.0`, with its entry in `plugins/runway/CHANGELOG.md`.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | The figure comes from the share and the reset time that the part has already. |
| II. A missing reading never breaks the band | Met | With no reset time there is no figure, and a test covers it. |
| III. Small, own code, no dependencies | Met | One field and two small changes. No option. No code was copied. |
| IV. Every surface, every system | Met | One more `Text` run in the same row. A row that has no room does not show it. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each case of the spec. Nobody reads the band before the release: the owner approved this on 2026-12-27 (decision record 0020). |

## Project Structure

```text
.specify/specs/214-show-share-at-reset/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0020) | The hooks tests, and CI on the merge commit. The run table says that nobody read the band. |
