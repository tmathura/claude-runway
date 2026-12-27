# Implementation Plan: Show the wisp at the right edge of the band

**Branch**: `feature/222-wisp-at-right-edge` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/222-wisp-at-right-edge/spec.md`

## Summary

The draw hook first looks if the wisp has room. If it has, a pure function puts the text and the calm pose in one grid
of 3 rows. If not, or after an error, the hook draws the row as today. The pose is `drawings.calm` in `lib/wisp.ts`, and
`grid.ts` gets its cells from `cellsOf` there (#221).

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none. The view does not change
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: the same tree with the option off
**Scale/Scope**: about 120 lines of code

## The change

- `plugins/runway/hooks/lib/grid.ts` (new): `hasRoom(parts, columns, rows, isShown)` for the rules of the place, and
  `gridOf(parts, columns, drawing)` for the 3 rows. `hasRoom` gets every part from `describe`, before `arrange` drops a
  part or adds an extra text. It also has `groupsOf`, which joins cells and texts that belong together, and `inOneLine`
  for the card.
- `plugins/runway/hooks/lib/layout.ts`: only what `grid.ts` needs from it is exported. The rules stay the same.
  `lib/wisp.ts` exports the type of a cell.
- `plugins/runway/hooks/runway.ts`: reads `options.wisp`, remembers for each surface if the wisp shows, and draws the
  grid in a `Box` with `mono`, with the boxes of research.md §5. The present row stays for every other case. Its code
  for the texts, the `Box` and the card of one part moves into `textsOf` and `partOf`, because the row and the grid both
  need it. The tree of the row stays the same (SC-001). The
  card gets one line with the wisp, when it fits, and stays beside the wisp. With no part, the hook ends before it asks
  for the wisp.
- `plugins/runway/.claude-plugin/plugin.json`: `userConfig.wisp`, a text with the choices `off` and `water`, default
  `off`.
- `tests/grid.test.ts` (new) and `plugins/runway/tests/runway.test.ts`: the cases of the spec.
- Docs: `README.md`, `plugins/runway/README.md`, `docs/configuration.md`, `docs/architecture.md`, `docs/operations.md`
  (how to turn the wisp on), `docs/wisp.md` and step 3 of the release run in
  `.claude/skills/workflow-common/RELEASE.md`.
- Release: minor (T006), with its entry in `plugins/runway/CHANGELOG.md`.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | It reads one option of the mod itself and the size of the band. Nothing is kept. |
| II. A missing reading never breaks the band | Met | An unknown size gives no wisp. An error gives the band as today. |
| III. Small, own code, no dependencies | Met | The reason for the option is in the spec, user story 1. It is off by default. |
| IV. Every surface, every system | Met | One tree of `Box` and `Text`. 3 rows only while the wisp shows, as the exception allows. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each case of the spec. Nobody reads the band before the release: the owner approved this on 2026-12-27 (decision record 0020). |
| The wisp | Met | Off by default, 10 columns at the right edge, no motion, and it goes away before any part does. |

## Project Structure

```text
.specify/specs/222-wisp-at-right-edge/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0020) | The hooks tests, and CI on the merge commit. The run table says that nobody read the band. |
