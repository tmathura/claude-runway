# Implementation Plan: Spread the parts of the band over three rows when the wisp is on

**Branch**: `feature/253-spread-parts-over-three-rows` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/253-spread-parts-over-three-rows/spec.md`

## Summary

A pure function puts the parts in three rows. The rule for the room, the grid and the way of the race then look at each row,
and no longer at one row. The draw hook draws each row with its own parts. Without the wisp nothing changes.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none. The view does not change
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: the same tree with the wisp off
**Scale/Scope**: about 180 added and removed lines in the five files of the mod. 2026-12-27: the first estimate was 60. The
cards that open downward and the room of each row needed more

## The change

- `plugins/runway/hooks/lib/grid.ts`:
  - `rowsOf(parts)` (new) gives the three lists of parts;
  - `roomsOf(columns, agents)` (new) gives the columns that the text of each row can use;
  - `hasRoom` looks at each row, and gets the number of agents that run, for the room of the flames;
  - `gridOf` gets the three rows. A cell knows its part by the index in its own row. A small drawing that would cover a
    text is left out, unless the scene may cover text;
  - `wayOf` gets the three rows and gives the shortest way;
  - the drawing starts one column more to the right.
- `plugins/runway/hooks/lib/acts.ts`: the places of the flames get a name, so that `grid.ts` can count their columns, and
  the scene of the race says that it may cover text.
- `plugins/runway/hooks/lib/layout.ts`: `startOf(row, index)` (new) is taken out of `placeCard`, which keeps its behaviour. A
  card that is not in the `Box` of its part needs the start of the part too. Added on 2026-12-27, while the code was made: the
  other way was a second copy of this sum.
- `plugins/runway/hooks/lib/wisp.ts`: `CHARACTERS` is exported, so that the picture of the band finds the dots of a
  character. Added on 2026-12-27, for the same reason.
- `plugins/runway/hooks/runway.ts`: the part of the draw hook for the wisp calls `arrange` and `inOneLine` for each row, and
  gives each row its own cards. The cards of rows 1 and 2 are drawn after the rows ([research.md](research.md) §4), so their
  `left` counts from the band, and the start of the part is added. The one row stays as it is.
- `tests/grid.test.ts`, `tests/acts.test.ts` and `plugins/runway/tests/runway.test.ts`: the cases of the spec. The tests
  that say where the text and the wisp are while the wisp shows change on purpose: the issue names them.
- `scripts/wisp-picture.mjs`, `tests/wisp-picture.test.mjs` and `docs/wisp-band.svg` (new): a picture of the whole band
  with the wisp, made by the same functions as the band. No present picture shows the band.
- Docs: the constitution, decision records 0024 (the layout) and 0025 (the release without a band reading), a link in
  0021, `README.md`, `plugins/runway/README.md`,
  `docs/architecture.md`, `docs/configuration.md`, `docs/wisp.md`, `CLAUDE.md` (the list of the pictures) and step 3 of the
  release run in `.claude/skills/workflow-common/RELEASE.md`.
- Release: 1.0.0 (T007), with its entry in `plugins/runway/CHANGELOG.md`. Nothing breaks, so the rule asks for a minor
  version. The owner chose 1.0.0 as the first full version.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | The draw reads nothing new and saves nothing new. |
| II. A missing reading never breaks the band | Met | Tests with parts that are missing, with an unknown size, and with an error in the code of the wisp. |
| III. Small, own code, no dependencies | Met | No new option and no new part. `arrange`, `placeCard` and `inOneLine` are used for each row. |
| IV. Every surface, every system | Met | One tree of `Box` and `Text`. The exception for three rows is there already. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each case of the spec. Nobody reads the band of 1.0.0 before the release: the owner approved this on 2026-12-27, and read the figures of 0.19.0 on that day. |
| The wisp | Met after the change of "Its place" | The owner agreed to the new layout on 2026-12-27. The change is in this ticket, with decision record 0024. |

## Project Structure

```text
.specify/specs/253-spread-parts-over-three-rows/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner is away and wants the release done (decision record 0025, as 0020 did for the releases before) | The hooks tests, a look in a hidden terminal, CI on the merge commit, and the owner's reading of 0.19.0. The functions that make the figures do not change. The run table says that nobody read the band of 1.0.0. |
