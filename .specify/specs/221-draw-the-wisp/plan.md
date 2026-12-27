# Implementation Plan: Set the drawing standard and draw the wisp

**Branch**: `feature/221-draw-the-wisp` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/221-draw-the-wisp/spec.md`

## Summary

One pure file holds the drawings as rows of dots and changes them into characters with colours. A script makes the
picture from the same dots. One page holds the standard.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none
**Testing**: `node --test`
**Target Platform**: Claude Code 2.1.323 or later; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: nothing uses the new file yet, so the band is the same
**Scale/Scope**: about 100 lines of code

## The change

- `plugins/runway/hooks/lib/wisp.ts` (new): the drawings by name, each with its rows and its two colours, and
  `cellsOf(rows, body, light)`. It gives the rows of cells, each with a character, a colour and a background when the
  cell has a second colour. It throws an error that names the cell or the row that is wrong. The size is no input: the
  drawings are only in this file, and the test names each one with its measures, so a new drawing that is not in the
  test fails.
- `scripts/wisp-picture.mjs` (new): `picture()` gives the text of the SVG. The script writes it to `docs/wisp.svg` only
  when it is run directly, as `scripts/history.mjs` does, so that a test can import it.
- `docs/wisp.svg` (new, made by the script) and `docs/wisp.md` (new, the standard).
- `tests/wisp.test.ts` (new): the drawings and the function. `tests/wisp-picture.test.mjs` (new): the picture. It is a
  `.mjs` file, because the type check refuses a `.ts` test that imports a script.
- Docs: `docs/architecture.md` links to the standard and names the file. `CLAUDE.md` names the script. `NOTICE` and
  `plugins/runway/NOTICE`.
- Release: patch, `0.15.1`, with its entry in `plugins/runway/CHANGELOG.md`.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | The file is not connected to a hook, and it reads nothing. |
| II. A missing reading never breaks the band | Met | The band does not use the file. |
| III. Small, own code, no dependencies | Met | The constitution allows the wisp. The drawings are made for this repo, and `NOTICE` says how. |
| IV. Every surface, every system | Met | Text characters only. No `Raster`. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each case of the spec. Nobody reads the band before the release: the owner approved this on 2026-12-27 (decision record 0020). |

## Project Structure

```text
.specify/specs/221-draw-the-wisp/
├── spec.md       # what the drawings must be
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0020) | The hooks tests, and CI on the merge commit. The run table says that nobody read the band. |
