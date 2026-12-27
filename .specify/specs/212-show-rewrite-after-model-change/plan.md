# Implementation Plan: Show the size of the rewrite after a model change

**Branch**: `feature/212-show-rewrite-after-model-change` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/212-show-rewrite-after-model-change/spec.md`

## Summary

The text for the size moves above the check of the model in `cachePart`, and the state of a changed model uses it too.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: none. The view does not change
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later; terminal, desktop app, VS Code; Windows, macOS, Linux
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: one row at 80 columns
**Scale/Scope**: 3 lines of code

## The change

- `plugins/runway/hooks/lib/cache.ts`: the constant `rewrite` of the cold state moves above the check of the model. Both
  texts end with it.
- `tests/cache.test.ts`: the two tests that the issue names get the size. New cases: 412,000 tokens; no count and zero;
  back to the model before; a changed model with a cache past its life.
- `tests/layout.test.ts`: a new test with a changed model at 80 columns.
- Docs: the states in `plugins/runway/README.md`.
- Release: minor, `0.10.0`, with its entry in `plugins/runway/CHANGELOG.md`.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | The part uses the token count of the context, which it has already. |
| II. A missing reading never breaks the band | Met | With no count the text of before shows, and a test covers it. |
| III. Small, own code, no dependencies | Met | One constant moves. No option, no new file of code. |
| IV. Every surface, every system | Met | The tree does not change. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each case of the spec. Nobody reads the band before the release: the owner approved this on 2026-12-27 (decision record 0020). |

## Project Structure

```text
.specify/specs/212-show-rewrite-after-model-change/
├── spec.md       # what changes for a user
├── research.md   # the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the backlog released without it (decision record 0020) | The hooks tests, and CI on the merge commit. The run table says that nobody read the band. |
