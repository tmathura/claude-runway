# Implementation Plan: Give the red wisp a tall flame

**Branch**: `bugfix/257-give-red-wisp-tall-flame` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/257-give-red-wisp-tall-flame/spec.md`

## Summary

Two rows of dots change in one drawing. The red state, its shake and the first frames of a reached limit take the drawing by
its name, so they follow with no other change of the code.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: two colours in a cell (`docs/wisp.md`)
**Scale/Scope**: one line of the mod

## The change

- `plugins/runway/hooks/lib/wisp.ts`: the two top rows of `drawings.red`.
- `tests/wisp.test.ts`: `EXPECTED.red.top`. `plugins/runway/tests/runway.test.ts`: the top row of `POSES.red`, which holds
  the characters of the drawing. Both change on purpose: the issue names them. The other tests of the shake, the reached
  limit, the shapes without colour and the pictures stay as they are, and cover the new drawing.
- `docs/wisp.svg` and `docs/wisp-states.svg`: made again with `scripts/wisp-picture.mjs`.
- `docs/wisp.md`: the top of the red pose in the table of the poses.
- Release: 1.0.1 ([research.md](research.md) §2), with its entry in `plugins/runway/CHANGELOG.md`.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | Nothing new is read or saved. |
| II. A missing reading never breaks the band | Met | No reading and no path of the code changes. |
| III. Small, own code, no dependencies | Met | One line of the mod changes. The drawing is made for this mod. |
| IV. Every surface, every system | Met | The same characters on each surface. |
| V. Tested, including failure paths | Met | The tests of the drawing, the scenes, the band and the pictures. The owner reads the band of 1.0.1 before the release. |
| The wisp | Met | Its size, its place, its moves and what it reads stay the same. |

## Project Structure

```text
.specify/specs/257-give-red-wisp-tall-flame/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```
