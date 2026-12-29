---
kind: "issue"
number: 260
title: "Let the wisp react to the mouse"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-28T20:22:48Z"
closed_at: "2026-12-29T19:24:52Z"
url: "https://github.com/tmathura/claude-runway/issues/260"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #260: Let the wisp react to the mouse

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-28T20:22:48Z, https://github.com/tmathura/claude-runway/issues/260

## Problem

The wisp does not react to the mouse. The parts of the band do: a card with details opens while the pointer is on a part (`plugins/runway/hooks/runway.ts:298`). Two things are missing for a person who turned the wisp on:

- **Its colour is not explained.** The person must know the table in the README to know why the wisp is yellow or red.
- **It is hard to see it move.** It moves once for one or two seconds when its state changes (`showState` in `plugins/runway/hooks/runway.ts:560`), and then stands still. While a part stays red for days, there is almost no move.

The owner asked on 2026-12-28 for a wisp that reacts to the pointer and to clicks, and agreed to the six reactions below, in one ticket.

A trial in a hidden terminal on 2026-12-28 (Claude Code 2.1.358, full screen) showed that a click on a `Button` that holds the drawing, a drawing that shows only under the pointer, and a button in the card all work, and that typing still goes to the prompt. It also showed two limits:

- Claude Code takes clicks on the same place that are less than about half a second apart as a double-click. It then selects text and copies it to the clipboard, and only the first click reaches the wisp. A mod cannot turn this off.
- The types of Claude Code say that VS Code and the mobile apps draw only the label of a `Button` that holds a drawing. The wisp would be gone there.

## Expected behaviour

In the terminal, while the wisp is shown:

1. **It looks at you.** While the pointer is on the wisp, its calm drawing has wide eyes.
2. **It says why.** A card beside the wisp opens while the pointer is on it. It names the state in plain words, with the part and the figure that cause it, for example `Red: 7d is at 88%`.
3. **It plays its move again.** A click plays the move of the present state once.
4. **It does a trick.** Every third click plays a trick in place of the move: a jump or a spin, in turn. A trick stays in the place of the wisp or in empty space.
5. **It gets annoyed.** Five clicks within five seconds turn it red. It shakes, and the card says `Stop poking me`. After two seconds at most it shows the state of the session again.
6. **It changes its kind.** A small `change` button in the card gives the next kind: water, fire, earth, air, and then water again.

## Solution requirements

- The wisp still stands still when nobody touches it. Each move that a click starts takes 2 seconds at most.
- With `Less motion` on, a click starts no move and no trick. The annoyed wisp is then a still drawing for 2 seconds.
- A move that a click starts never hides a real change: a new state, a costly prompt and the race of a reset go first, and end it.
- A click during a costly prompt or a race does nothing.
- The kind that the `change` button gives is kept for later sessions, in the store of the mod. A new pick for `Wisp` in `/config` wins over it. `off` stays off. The mod does not read or write the settings of Claude Code.
- The card uses only the figures and states that the band has already. It covers text only while the pointer is on the wisp or on the card, and nothing in the band moves when it opens.
- The buttons are drawn in the terminal only. On every other surface the band and the wisp stay as they are now, for the kind that is picked.
- Without the wisp, the band does not change.
- The README says how to use the mouse with the wisp, and that very fast clicks copy text.
- The rules for the wisp in the constitution allow a `Button` for this, and name the terminal as the only place for it. A decision record holds the reasons and the dropped options.
- Tests on `main` that change on purpose: those in `plugins/runway/tests/runway.test.ts` that read the whole tree of the wisp in the terminal, because it has one more box; those in `tests/wisp.test.ts`, `tests/acts.test.ts` and `tests/wisp-picture.test.mjs` that name each pose and each picture, because each kind gets wide eyes and the pictures get the tricks.
- Release: 1.1.0, new behaviour that breaks nothing.

## Acceptance criteria

- [ ] In the terminal, the pointer on the wisp shows wide eyes and the card. Without the pointer, the band looks the same as in 1.0.1.
- [ ] The card names the reason for each state: a limit is reached, a cold cache, red, yellow, agents, working and calm.
- [ ] A click plays the move of the present state again, also while the wisp is red. While agents run or Claude works, it plays the calm move, because the card covers the flames and the dots. Every third click plays a trick.
- [ ] Five clicks within five seconds give the annoyed wisp with `Stop poking me` for 2 seconds at most. Four clicks, or five in a longer time, do not.
- [ ] `change` gives the next kind, a new session keeps it, and a new pick in `/config` wins.
- [ ] With `Less motion` on, no click starts a move.
- [ ] A new state, a costly prompt and a race end a move that a click started.
- [ ] A store that cannot be read or written, or that holds a wrong value, leaves the band and the wisp working.
- [ ] The tree on a surface other than the terminal is the same as in 1.0.1 for the present kind.
- [ ] A look in a real terminal shows the pointer, the click and `change`, and that typing still goes to the prompt.

## Plan comparison

The plans of Codex, Copilot CLI and Claude agree on this: a button with the drawing in the terminal only, a hidden card that opens under the pointer, the present timers for the moves of a click, the kind in the store of the mod together with the value of the option, and version 1.1.0.

- **From Copilot CLI:** the rules for the clicks, the kinds and the text of the card go in a pure file of their own.
- **From Codex:** the reason in the card comes from the same check that picks the state. A new pick in `/config` deletes the kind that was saved.
- **Changed from all three plans:** the wisp at rest gets no button. A second trial showed that a click lands on a button that shows only under the pointer, so the rows of the band do not change.
- **Dropped:** a jump by columns (Copilot CLI). It looks like the shake of the red wisp. The wisp becomes its small flame, which goes up and down.
- **Added by the plan review:**
  - While agents run or Claude works, a click plays the calm move of the tip and the eyes, because the card covers the flames and the dots.
  - The annoyed wisp starts the count of the clicks again, but not the turn of the tricks. Its card has no `change`.
  - A picked kind holds on every surface. It is saved as two numbers, and a new pick in `/config` deletes it.
  - The clicks start again after `/clear` and when the wisp goes away and comes back.
  - Each line of the card stays on one row, so that `change` can be clicked in a narrow window.
  - The hooks tests also run with Claude Code 2.1.323, on a copy without the prop of #255.

Analyze: clean after 17 passes; left: none

Plan review: 6 rounds, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

Spec: .specify/specs/260-wisp-reacts-to-mouse/

***

**Comment** by `tmathura`, 2026-12-29T17:58:44Z, https://github.com/tmathura/claude-runway/issues/260#issuecomment-8194824998

Plan review round 1 (2026-12-29): Codex needs-attention, 4 findings; Copilot CLI needs-attention, 3 findings

fixed: Copilot CLI: the spec does not say which count starts again after the annoyed wisp: the count of the clicks does, and the turn of the tricks goes on; a table in FR-007 gives clicks 1 to 10

fixed: Codex: a failed save has two outcomes: a store that cannot be read gives the kind of the option, and one that cannot be written keeps the new kind until the session ends

fixed: Codex: the saved kind conflicts with the same tree on the other surfaces: a picked kind holds on every surface, with the tree that 1.0.1 draws for that kind

fixed: Codex: the card of the annoyed wisp has no `change`, but an edge case needs it: the edge case now says that there is no such button then

fixed: Copilot CLI: the hooks tests cannot prove that the pointer opens the card: the look in a terminal (T010) must be done, with its results in the PR, before the PR opens; and a test compares the rows with those of 1.0.1

rejected: Copilot CLI: the new store key needs a type in `index.d.ts` and a migration: wrong: that file holds the types of the state, not of the store; each store key is written on its own, so no other key can change, and 1.0.1 does not read the new one

rejected: Codex: the wisp does not show on Claude Code 2.1.323: out of scope: true before this change too, and #255 is its ticket; the plan now names it

***

**Comment** by `tmathura`, 2026-12-29T18:02:04Z, https://github.com/tmathura/claude-runway/issues/260#issuecomment-8194917122

Plan review round 2 (2026-12-29): Codex needs-attention, 3 findings; Copilot CLI needs-attention, 2 findings

fixed: Codex: a kind that was replaced in `/config` can come back after a session in between: the mod deletes the saved kind when a session starts with another value of the option, and a test goes from water to air and back

fixed: Codex: nothing makes sure that the last click of two open sessions is the one that is saved: the spec now says that the store keeps the value that it wrote last

fixed: Codex: the five clicks can include clicks that Claude Code does not give to the mod: FR-007 now counts the clicks that the mod gets, and its table has clicks 600 to 900 ms apart

fixed: Copilot CLI: the spec does not say how clicks count with less motion, nor what happens at exactly 5 seconds: they count in the same way, also for the turn of the tricks, and exactly 5 seconds is still inside

rejected: Copilot CLI: the release breaks Principle V with no exception in the constitution: wrong: "Development workflow" lets a plan mark a principle as not met, with the approval of the owner and a line in Complexity Tracking; both are there

***

**Comment** by `tmathura`, 2026-12-29T18:05:29Z, https://github.com/tmathura/claude-runway/issues/260#issuecomment-8195012720

Plan review round 3 (2026-12-29): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 2 findings

fixed: Codex: an old pick can come back when the store cannot delete it: the spec now says so, and a test covers it

fixed: Codex: a resize takes the clicks away, and the spec does not say it: the clicks and the turn of the tricks start again when the wisp comes back, and a test covers it

fixed: Copilot CLI: nothing shows that the card stays open when the pointer goes to it: the trial of 2026-12-28 did show it, and `research.md` now has it; the plan names the box that owns the pointer, and T010 does the same way again

fixed: Copilot CLI: the sixth click of story 2 and the table of FR-007 can be read as two rules: FR-006 now counts from the last annoyed wisp

***

**Comment** by `tmathura`, 2026-12-29T18:08:02Z, https://github.com/tmathura/claude-runway/issues/260#issuecomment-8195083464

Plan review round 4 (2026-12-29): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 2 findings

fixed: Codex: the start of one session can delete the kind that another session just saved: the mod reads the store again just before it deletes, as it does for the saved limits, and a test covers it

fixed: Codex: in a narrow window the card can lose its text or `change`: each line stays on one row and the text is cut at its end; T010 looks at the narrowest window that shows the wisp

fixed: Copilot CLI: the spec does not say who has the turn when a trick and the annoyed wisp come at the same click: a trick that is replaced takes no turn, each other one does

fixed: Copilot CLI: the table with the click times can be read in two ways: it now says that each time is one trial of five clicks

***

**Comment** by `tmathura`, 2026-12-29T18:10:26Z, https://github.com/tmathura/claude-runway/issues/260#issuecomment-8195149501

Plan review round 5 (2026-12-29): Codex needs-attention, 2 findings; Copilot CLI needs-attention, 1 finding

fixed: Codex: while agents run or Claude works, the card covers all that a click moves: in these two states a click now plays the calm move of the tip and the eyes, and T010 looks at it with the pointer on the wisp

fixed: Codex: a kind that another session saves between the last read and the delete is lost: the store has no step that does both at once, so the spec now names this limit; one click on `change` solves it

fixed: Copilot CLI: the mouse was tried on Claude Code 2.1.358 only: T009 now also runs the hooks tests with 2.1.323, on a copy without the prop of #255

***

**Comment** by `tmathura`, 2026-12-29T18:13:11Z, https://github.com/tmathura/claude-runway/issues/260#issuecomment-8195225159

Plan review round 6 (2026-12-29): Codex needs-attention, 2 findings; Copilot CLI approve

rejected: Codex: a save that ends only after the option was changed can bring an old pick back: rare case: a save takes some milliseconds, and a person needs longer than that to change the option in `/config`; the harm is another kind of wisp, and one click on `change` solves it

rejected: Codex: the card can be narrower than the word `change`: rare case: this needs a terminal of 15 columns, with the cost as the only reading; the wisp can still be clicked there, and `/config` changes the kind
