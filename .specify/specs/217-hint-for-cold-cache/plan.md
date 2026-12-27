# Implementation Plan: Say what to do when the cache is cold and the context is large

**Branch**: `feature/217-hint-for-cold-cache` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/217-hint-for-cold-cache/spec.md`

## Summary

`cachePart` gives the hint as the extra text of the cold state. `arrange` adds each extra text on its own, the hint last.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none. The view does not change
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: one row at 80 columns
**Scale/Scope**: about 10 lines of code

## The change

- `plugins/runway/hooks/lib/cache.ts`: the cold state gets `extra` from the size in FR-001 ([spec.md](spec.md)). The
  count is compared before it is rounded.
- `plugins/runway/hooks/lib/layout.ts`: `arrange` goes through `DROP_ORDER` from its end, and adds the extra text of each
  part when the row then still fits.
- `tests/cache.test.ts`, `tests/layout.test.ts`, `plugins/runway/tests/runway.test.ts`: new cases. The two tests that the
  issue names can also check the hint.
- Docs: `plugins/runway/README.md` (the states), `docs/configuration.md` (the start of the hint, and the dim texts),
  `docs/architecture.md` (the order of the extra texts), `NOTICE` and `plugins/runway/NOTICE`.
- Release: minor, `0.12.0`, with its entry in `plugins/runway/CHANGELOG.md`.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | The hint is a text. The mod runs no command. The size is a figure that the part shows already. |
| II. A missing reading never breaks the band | Met | With no size there is no hint, and a test covers it. |
| III. Small, own code, no dependencies | Met | It uses the extra text that is there. No option. No code was copied. |
| IV. Every surface, every system | Met | One more `Text` run in the same row. A row that has no room does not show it. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each case of the spec. Nobody reads the band before the release: the owner approved this on 2026-12-27 (decision record 0020). |

## Project Structure

```text
.specify/specs/217-hint-for-cold-cache/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0020) | The hooks tests, and CI on the merge commit. The run table says that nobody read the band. |
