# Implementation Plan: Take the life of the prompt cache from the reported figures

**Branch**: `feature/211-cache-life-from-figures` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/211-cache-life-from-figures/spec.md`

## Summary

The view gets one new field, the life of the cache that a turn named last. The `cache` part uses it, and falls back to
the guess of today when it is empty.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: the session's state only. The fields of the view change, so its shape tag goes to `view-5`
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: no new hook, no option
**Scale/Scope**: about 20 lines of code

## The change

- `plugins/runway/types/index.d.ts`: `View` gets `cacheLife: number | null`.
- `plugins/runway/hooks/lib/view.ts`: `TurnTokens` gets the two counts, `EMPTY` gets `cacheLife: null`, and a small
  function gives the life of a turn by FR-002, or nothing. `withTurn` takes it, and otherwise keeps the present one. It
  does not depend on the other token counts of the turn. `withClear` keeps it with the limits and the agents.
  `withCompact` keeps all other fields already (FR-005).
- `plugins/runway/hooks/lib/cache.ts`: `CacheFacts` gets `life: number | null`. The part uses it, or else the present
  guess. The two constants move to `view.ts`, with names that fit both uses. The comment that says that the life is not
  reported goes.
- `plugins/runway/hooks/lib/layout.ts`: `describe` passes `view.cacheLife`.
- `plugins/runway/hooks/runway.ts`: only the shape tag.
- Tests: new cases in `tests/view.test.ts`, `tests/cache.test.ts` and `plugins/runway/tests/runway.test.ts`. The view
  that lists every field in `tests/layout.test.ts` (`FULL`) gets the new one.
- Docs: "What the figures are" in `plugins/runway/README.md`, and in `docs/configuration.md` the text on the life and the
  row of the view in "What the mod keeps": the life is kept, also after `/clear` and a resume. `docs/architecture.md`
  names the shape tag.
- Release: minor, `0.9.0`, with its entry in `plugins/runway/CHANGELOG.md`.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | The two counts are token counts of a turn that the mod reads already. The view keeps one more number. |
| II. A missing reading never breaks the band | Met | An absent or wrong pair changes nothing, and tests cover it. The type file of 2.1.358 declares both counts as optional. |
| III. Small, own code, no dependencies | Met | No dependency, no option, no new file of code. |
| IV. Every surface, every system | Met | The tree does not change. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each case of the spec. Nobody reads the band before the release: the owner approved this on 2026-12-27 (decision record 0020). |

## Project Structure

```text
.specify/specs/211-cache-life-from-figures/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0020) | The hooks tests, and CI on the merge commit. The run table says that nobody read the band. |
