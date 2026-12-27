# Implementation Plan: Keep the band still for people who asked for less motion

**Branch**: `feature/219-option-for-less-motion` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/219-option-for-less-motion/spec.md`

## Summary

A new option of the mod. With it on, the three animations have nothing to play, so no timer of theirs starts.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none. The view does not change
**Testing**: `node --test` for the check on the source; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: the same band with the option off
**Scale/Scope**: about 10 lines of code

## The change

- `plugins/runway/.claude-plugin/plugin.json`: `userConfig.lessMotion`, a boolean, default `false`.
- `plugins/runway/hooks/runway.ts`: `canPlay` ([research.md](research.md) §2) takes the place of the check for the timer
  before the burn, `setPulse` and `setEmptying`, and comes before the last two in the look of every 30 seconds.
- `plugins/runway/tests/runway.test.ts`: the scenarios and the edge cases of the spec, on every surface.
- `tests/privacy.test.mjs` (new): the check of SC-003 on every file in `plugins/runway/hooks/`.
- `tests/options.test.mjs` (new): the check of SC-004 ([research.md](research.md) §3).
- Docs: `README.md`, `plugins/runway/README.md`, `docs/configuration.md`, `docs/architecture.md`, `docs/operations.md`,
  `NOTICE` and `plugins/runway/NOTICE`.
- `docs/decisions/0023-an-own-option-for-less-motion.md`: the decision of the owner, with its line in the `README.md`
  there.
- Release: minor, `0.17.0`, with its entry in `plugins/runway/CHANGELOG.md`.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | It reads one option of the mod itself, as `alerts`, `workdays` and `wisp` do. It reads no setting of Claude Code, and a test checks that. |
| II. A missing reading never breaks the band | Met | A missing or empty value counts as off. |
| III. Small, own code, no dependencies | Met | "Why an option" in the spec gives the reason. One switch. No code was copied. |
| IV. Every surface, every system | Met | The band has the same tree. The tests run on every surface. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each case of the spec. Nobody reads the band before the release: the owner approved this on 2026-12-27 (decision record 0020). |

## Project Structure

```text
.specify/specs/219-option-for-less-motion/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0020) | The hooks tests, and CI on the merge commit. The run table says that nobody read the band. |
