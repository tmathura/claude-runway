# Implementation Plan: Give the calm band more colour

**Branch**: `feature/21-colour-calm-band` | **Date**: 2026-12-26 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/021-colour-calm-band/spec.md`

## Summary

Two new styles, one for the labels and one for the cost. The filled cells of a calm bar use the style of the empty green
cells. The context chart gets one run for each bar. Only styles change.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none; the view does not change, so the shape tag stays
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: the text and the width stay; `Box` and `Text` only
**Scale/Scope**: about 30 lines of code

## The change

- `lib/view.ts`: `Style` gets `label` and `quiet`.
- `runway.ts`: `LOOKS` gives `label` the colour `suggestion` and `quiet` the colour `merged` (research §4).
- `lib/limits.ts`: the label run has the style `label`. The bar gives the style `good` to each filled cell while the
  tone is calm.
- `lib/context.ts`: one small function gives the tone of a share of the window (calm, warn, alert). The part and each
  bar use it. In a calm part, the label and the tokens are two runs. The chart is one run for the space before it and
  one run for each bar. `chart()` still gives the text of the bars.
- `lib/cache.ts`: in the calm states (`cache 52m`, `cache warm`, `cache compacted`), the label is a run of its own.
- `lib/meters.ts`: the cost has the style `quiet`.
- `lib/layout.ts` does not change: the width counts the characters of all runs.
- Docs: `docs/configuration.md` gets a table of the colours. `plugins/runway/README.md` ("The limit bar") says what the
  green and yellow cells mean now. `plugins/runway/CHANGELOG.md` gets its entry.
- Release: minor, `0.4.0`, because the look of the band changes and nothing breaks.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | Only the styles of drawn text change. |
| II. A missing reading never breaks the band | Met | No new reading. The tests of a missing one stay. |
| III. Small, own code, no dependencies | Met | No dependency, no new file, no option. |
| IV. Every surface, every system | Met | A hooks test checks the colours of a full band on each surface. |
| V. Tested, including failure paths | Not met, for the release run only | Tests check the style of each run in each state. Nobody reads the band before the release: the owner approved this on 2026-12-26 (decision record 0019). |

## Project Structure

```text
.specify/specs/021-colour-calm-band/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0019) | The hooks tests on every surface, and CI on the merge commit. The run table says that nobody read the band. |
