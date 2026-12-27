# Implementation Plan: Let the wisp act out the state of the session

**Branch**: `feature/223-wisp-acts-out-session` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/223-wisp-acts-out-session/spec.md`

## Summary

A pure file gives the state of the wisp and the scenes of each state and event. The draw hook puts the scene of the
moment in the grid of #222. A new state or an event runs a short list of scenes with the shared `play`.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none. The view does not change
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: the same tree with the option `wisp` off; the present calls of `gridOf` stay
**Scale/Scope**: about 340 lines of code (2026-12-27: the plan said 150; the scenes and the state of each surface
took more)

## The change

- `plugins/runway/hooks/lib/acts.ts` (new): the states with their order (`stateOf`), and the scenes of each state, the
  costly prompt and the race.
- `plugins/runway/hooks/lib/wisp.ts`: four new drawings ([research.md](research.md) §1).
- `plugins/runway/hooks/lib/limits.ts`: a function that says if a limit is reached, from the same reading as the part.
- `plugins/runway/hooks/lib/grid.ts`: `gridOf` takes a scene, and `wayOf` finds how far the race can go. The scenes
  of the race in `acts.ts` end their trail there too.
- `plugins/runway/hooks/runway.ts`: `wisps` remembers for each surface that shows the wisp its last state and the move
  that runs there. One more object has the event that plays now, with its surfaces. The draw starts a move for a new
  state. The costly prompt and the race start next to the burn and the emptying bar. `/clear`, a resume, the start and
  the end of a session end every move. All of it uses `play` and `canPlay`.
- `scripts/wisp-picture.mjs`: also makes `docs/wisp-states.svg`, with each still pose and one scene of each event.
  `acts.ts` imports `wisp.ts` with no file ending, so the command becomes
  `node --import ./tests/resolve-ts.mjs scripts/wisp-picture.mjs`, in the docs and in the message of the test.
- Tests: `tests/acts.test.ts` (new), `tests/grid.test.ts`, `tests/limits.test.ts`, `tests/wisp.test.ts` and
  `tests/wisp-picture.test.mjs` (the new drawings, as [docs/wisp.md](../../../docs/wisp.md) says) and
  `plugins/runway/tests/runway.test.ts`.
- Docs: `plugins/runway/README.md` (the table), `docs/wisp.md`, `docs/configuration.md`, `docs/architecture.md`,
  `README.md`, `CLAUDE.md` (the line of the picture script) and step 3 of the release run in
  `.claude/skills/workflow-common/RELEASE.md`, where they say that the wisp stands still.
- Release: minor, 0.18.0, with its entry in `plugins/runway/CHANGELOG.md`.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | It reads no more than before (research.md §2). Nothing is kept. |
| II. A missing reading never breaks the band | Met | A missing reading counts for no state. With no reading at all there is no band, as today. An error in the code of the wisp gives the one row, as today. |
| III. Small, own code, no dependencies | Met | No new option and no new part. It uses `play`, `burnOf`, `drainsOf` and `gridOf`. |
| IV. Every surface, every system | Met | The same tree of `Box` and `Text` as in #222. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each case of the spec. Nobody reads the band before the release: the owner approved this on 2026-12-27 (decision record 0020). |
| The wisp | Met | It moves only on an event, 2 seconds at most, the race 4 seconds. Only the race covers text, after a reset. |

## Project Structure

```text
.specify/specs/223-wisp-acts-out-session/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0020) | The hooks tests, and CI on the merge commit. The run table says that nobody read the band. |
