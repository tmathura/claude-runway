# Implementation Plan: Let the wisp react to the mouse

**Branch**: `feature/260-wisp-reacts-to-mouse` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `.specify/specs/260-wisp-reacts-to-mouse/spec.md`

## Summary

After the three rows of the band, the terminal gets one more `Box`, over the place of the wisp. It shows nothing until the
pointer is on it. Then the surface shows a button with the drawing, and a card with the reason. The press of the button uses
the timers that the moves of the wisp have today.

## Technical Context

**Language/Version**: TypeScript, loaded as it is by Claude Code and by Node 22.18 or later
**Primary Dependencies**: none
**Storage**: one new key in the store of the mod, `wisp`: `{ kind, option }`, two numbers from 0 to 3. No other key and no
state type changes, and 1.0.1 does not read the new key
**Testing**: `node --test` for the pure files; `claude plugin test` for the hooks
**Target Platform**: Claude Code 2.1.323 or later. The mouse works in a full-screen terminal. On
2.1.323 the wisp itself does not show, before and after this change ([#255](https://github.com/tmathura/claude-runway/issues/255))
**Project Type**: a Claude Code plugin with one hooks module
**Constraints**: the same rows at rest, and the same tree on every other surface
**Scale/Scope**: about 350 added lines in the mod, not counting tests (2026-12-29; the plan said 200, before the refactor and the comments)

## The change

- `plugins/runway/hooks/lib/poke.ts` (new, pure):
  - `poked(clicks, now)` gets the clicks so far and gives the new ones, with what the click does: `move`, `jump`, `spin` or
    `annoyed`. The clicks are the times of the last five seconds, the number of clicks since
    the start or the last annoyed wisp, and the number of tricks since the start;
  - `nextKind(kind)`;
  - `keptKind(saved, option)` gives the saved kind, or nothing for a wrong value or another option;
  - `reasonOf(state, view, parts, facts)` gives the first line of the card, with the same `facts` that `describe` gets. It gets the state from `stateOf`, so that the card and the
    colour cannot differ. The figures come from the functions that the band uses (`shownShare`, `limitEnd`, `contextState` and those of the cache).
- `plugins/runway/hooks/lib/wisp.ts`: each kind gets the pose `eyesWide`. `drawings.eyesWide` is the one of water, as today.
  `backOf(drawing)` gives a drawing with no eyes.
- `plugins/runway/hooks/lib/acts.ts`: `jumpOf(drawing)`, `spinOf(drawing)` and `ANNOYED` give the scenes, 13 frames at most.
  The moves of a click are those of the state, and for `agents` and `works` the calm ones with the still drawings beside them.
  A trick has the drawing and the colours of the present state.
- A refactor that the card needs (Principle III; added on 2026-12-29, during the work), so that the card and the band use one rule. Each present caller
  keeps its behaviour:
  - `cacheState` out of `cachePart` in `lib/cache.ts`. Callers: `cachePart` and `reasonOf`;
  - `leftText` out of `contextPart` in `lib/context.ts`. Callers: `contextPart` and `reasonOf`;
  - `cacheFactsOf` out of `describe` in `lib/layout.ts`. Callers: `describe` and `reasonOf`;
  - `isSubscription` out of `describe` in `lib/layout.ts`. Callers: `describe` and `cacheFactsOf`;
  - `lineOf` out of the draw hook in `runway.ts`, for the rows and the button; and `cardOf` there takes more children, for `change`;
  - `startMove` out of `showState` in `runway.ts`. Callers: `showState` and the click;
  - `limitOf` in `lib/limits.ts` is new, and `isRecord` of `lib/view.ts` is exported, for `lib/poke.ts`.
- `plugins/runway/hooks/runway.ts`:
  - the record of a surface that shows the wisp also has its clicks, which end with it (`forgetStates` clears them too, because the record stays after `/clear`), and the scenes of a click (a move, a trick or the annoyed wisp).
    `endMove` takes the scenes away, so the present calls end a click too. The check in
    `showState` that ends a move at the length of the state's own move leaves the scenes of a click alone, because they
    have their own length, also with `Less motion`;
  - the draw hook adds the new `Box` in the terminal, after the cards of the parts. This `Box` has the key, so it owns the
    pointer. The button and the card are its children, side by side with no gap;
  - a press starts the move, the trick or the annoyed wisp with `play`;
  - `session.start` reads the kind, and deletes it when the option has another value. Just before, it reads the store again,
    as `runway.ts` does for the saved limits, so that a kind that another session saved stays. `change` saves it. An error of the store changes nothing else.
    The band does not wait for this read. Only the end of `session.start` does (changed on 2026-12-29, see "The wait" in [research.md](research.md) §7);
  - a press that comes late does nothing: after the end of the session, or when the wisp has another kind or state.
- `tests/poke.test.ts` (new), `tests/acts.test.ts`, `tests/wisp.test.ts` and `plugins/runway/tests/runway.test.ts`: the
  cases of the spec. Tests that read the whole tree of the wisp in the terminal change on purpose, because it has one more
  `Box`. So do the tests that name each pose of the four kinds and each picture.
- `scripts/wisp-picture.mjs`, `tests/wisp-picture.test.mjs`, `docs/wisps.svg` and `docs/wisp-states.svg`: the wide eyes of
  each kind, the jump, the spin and the annoyed wisp.
- Docs: the constitution (Principle IV and "The wisp"), decision records 0026 (the mouse) and 0027 (the release without a
  band reading), `README.md`, `plugins/runway/README.md`, `docs/architecture.md`, `docs/configuration.md`,
  `docs/operations.md` and `docs/wisp.md`.
- Release: 1.1.0, with its entry in `plugins/runway/CHANGELOG.md`. It is new behaviour that breaks nothing.

## Constitution Check

| Principle | Status | Proof |
| --- | --- | --- |
| I. Watch only | Met | A press changes only the drawing of the wisp and one value in the store of the mod: two numbers ([research.md](research.md) §7). |
| II. A missing reading never breaks the band | Met | The new code is inside the present catch of the wisp. Tests with a store that fails, with a wrong value and with missing figures. |
| III. Small, own code, no dependencies | Met | No new option. `play`, `endMove`, `stateOf` and the cards of the parts are used again. |
| IV. Every surface, every system | Met after its change | The rows are the same tree on every surface. The change allows one more `Box` in the terminal, because the other surfaces cannot draw the button. |
| V. Tested, including failure paths | Not met, for the release run only | Tests cover each case of the spec. Nobody reads the band of 1.1.0 before the release: the owner approved this on 2026-12-28. |
| The wisp | Met after the change of "Motion", "Over the text", "What it reads" and "How it is drawn", with the new rule "The mouse" | The owner agreed to the six reactions on 2026-12-28. The change is in this ticket, with decision record 0026. |

## Project Structure

```text
.specify/specs/260-wisp-reacts-to-mouse/
├── spec.md       # what changes for a user
├── research.md   # the trials, the decisions and the rejected alternatives
├── plan.md       # this file
└── tasks.md      # the task list
```

## Complexity Tracking

| Not met | Why | What replaces it |
| --- | --- | --- |
| Principle V, the band reading before the release | The owner wants the release done with no wait (decision record 0027) | The hooks tests, a look in a hidden terminal and CI on the merge commit. The figures do not change: the refactor above only moves code, and each present caller keeps its behaviour. Also, the owner said on 2026-12-28 that the numbers of 1.0.1 are right. The run table says that nobody read the band of 1.1.0. |
