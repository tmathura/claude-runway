# Implementation Plan: Add three more wisps and let the person pick one

**Branch**: `feature/224-add-three-more-wisps` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/224-add-three-more-wisps/spec.md`

## Summary

The calm poses are made by one function from the tip and the colours of an element. The option picks the element, and
the scenes use its poses.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: `drawings` keeps its names, their order and their values, so that the present tests and pictures stay.
`actOf` and `raceScene` get the element as a last parameter with water as its default, so that their present calls stay
**Scale/Scope**: about 80 lines of code

## The change

- `plugins/runway/hooks/lib/wisp.ts`: the function that makes the calm poses, the table of the four elements, and the
  function that finds one by the value of the option ([research.md](research.md) §1 to §3).
- `plugins/runway/hooks/lib/acts.ts`: the scenes of `asleep`, `works`, `calm`, `agents` and the race use the poses of
  the element.
- `plugins/runway/hooks/runway.ts`: takes the element from the option, in place of the test for `water`, and passes it
  on.
- `plugins/runway/.claude-plugin/plugin.json`: the three choices, and the description of the option.
- `scripts/wisp-picture.mjs`: also makes `docs/wisps.svg`: one row for each element, with its calm poses, its small
  flame and its dot, on both backgrounds.
- Tests: `tests/options.test.mjs`, `tests/wisp.test.ts`, `tests/acts.test.ts`, `tests/wisp-picture.test.mjs` and
  `plugins/runway/tests/runway.test.ts`.
- Docs: `docs/wisp.md`, `docs/configuration.md` (with the picture), `docs/architecture.md`, `plugins/runway/README.md`
  (with a link to the picture, because the installed mod has no `docs/`), `README.md` and `CLAUDE.md` (the line of the
  picture script).
- `.claude/skills/workflow-common/RELEASE.md`: the look of the wisp in the band reading holds for each of the four.
- `NOTICE` and `plugins/runway/NOTICE`: the tips and the colours of the three new wisps came after the trial of the
  owner.
- Release: minor, 0.19.0, with its entry in `plugins/runway/CHANGELOG.md`.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | It reads nothing new but its own option. |
| II. A missing reading never breaks the band | Met | A wrong value gives the band with no wisp. The rest is as in #223. |
| III. Small, own code, no dependencies | Met | No new option: three more choices of a present one, which the owner asked for. One function makes the poses of all four. |
| IV. Every surface, every system | Met | The same tree of `Box` and `Text` as in #222, with other colours and characters. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each case of the spec. Nobody reads the band before the release: the owner approved this on 2026-12-27 (decision record 0020). |
| The wisp | Met | Off stays the default. The drawings are made for this repo with an AI tool, as `NOTICE` says already. It gets one more sentence, because the owner approved only the trial of the blue wisp. The picture of each one is in `docs/`. |

## Project Structure

```text
.specify/specs/224-add-three-more-wisps/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0020) | The hooks tests, and CI on the merge commit. The run table says that nobody read the band. |
