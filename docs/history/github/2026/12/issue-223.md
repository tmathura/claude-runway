---
kind: "issue"
number: 223
title: "Let the wisp act out the state of the session"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:34Z"
closed_at: "2026-12-27T11:02:56Z"
url: "https://github.com/tmathura/claude-runway/issues/223"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #223: Let the wisp act out the state of the session

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-26T19:36:34Z, https://github.com/tmathura/claude-runway/issues/223

## Problem

A wisp that only stands there is decoration. The pet of [claude-deck](https://github.com/nvr0x5/claude-deck) is useful because it shows what happens.

**Changed on 2026-12-26:** the wizard became a wisp, a small flame with two eyes. The owner looked at trials of both. The wizard needs 6 rows and has too many small parts for a terminal.

## Expected behaviour

A person sees the state of the session from the wisp, without reading a figure.

## Solution requirements

- Use only what the mod knows already. Start in the plan from this table. All of it was played in the trial:

  | The session | The wisp | Over the text | From |
  | --- | --- | --- | --- |
  | Waits for the person | Stands calm | No | `isWorking` is false |
  | A turn runs | Looks toward the text, with small dots beside it | No | `isWorking` is true |
  | Agents run | Small flames beside it, three at most | No | the agents count |
  | A prompt took 1 point of the 5-hour limit or more | Turns orange with wide eyes, sparks fly out | No | the burn |
  | A part is yellow | Turns yellow, wide eyes, a drop of sweat | No | the tone of the parts |
  | A part is red | Turns red, wide eyes, shakes for a moment | No | the tone of the parts |
  | A limit is reached | Shrinks to a small ember, until the reset | No | the share is 100% |
  | The cache is cold | Turns grey and sleeps, with a `z` | No | the cache state |
  | A limit window started again | Races along the band and back with a trail of colours | **Yes** | the emptying bar |

- The wisp moves only when a state starts. Then it holds a still pose. An animation takes 2 seconds at most, and the race along the band 4 seconds at most (#220).
- Sparks and small flames use the empty rows above and below the text. They cover no figure.
- After the race, the wisp is back in its place, and no text is covered.
- The race goes over the last parts of the band first. It does not cover a part that is yellow or red.
- One pure function gives the pose from the view and the time. When several states hold, the first one in this list wins:
  1. a limit is reached;
  2. the cache is cold, and no other part is red;
  3. a part is red;
  4. a part is yellow;
  5. agents run;
  6. a turn runs;
  7. calm.
- Point 2 is needed because a cold cache makes its own part red. Without it the wisp would never sleep.
- The costly prompt and the new limit window are events. Each plays once, and then the wisp shows the state from the list. When both come at once, the new limit window plays.
- The wisp shows nothing that the band does not show as text. It is an extra sign and never the only one.
- A new event ends the animation before it. Use the shared `play` function in `plugins/runway/hooks/runway.ts`. No timer runs while the wisp is still.
- With less motion asked for (#219), only the still poses show.
- A missing reading gives the calm pose.

## Acceptance criteria

- [ ] The code follows the table and the order of the states.
- [ ] A cold cache with no other red part gives the sleeping wisp. A cold cache with a red limit gives the red one.
- [ ] `node --test` tests cover each state, two states at the same time, and a view with no reading.
- [ ] A test shows that only the race covers text, that it does not cover a yellow or red part, and that the text is whole again after it.
- [ ] A hooks test shows that an event plays its animation once, within its time, and leaves no timer.
- [ ] No timer is left after `/clear` and after the end of the session.
- [ ] After `/clear`, a resume and a limit reset, the wisp shows the new state.
- [ ] A picture in `docs/` shows each state, and the PR links to it. The owner saw these states in the trial of 2026-12-26, so the merge does not wait for a new approval. The PR says which ones nobody has seen in a real session.
- [ ] The mod's README has the table of the states.
- [ ] The change is a minor release, with its `CHANGELOG.md` entry.

Depends on #219 and #222

## Plan comparison

Codex and Copilot CLI each wrote a plan from the task alone. Both agree with the merged plan on one pure function for the state, one animation at a time for the wisp, the shared `play`, the race in the grid of #222, the docs, the tests and the version 0.18.0.

- **From Codex:** the state comes from the parts that the band shows, so the wisp and the text never disagree. A new event ends the animation before it, also when the change of the view runs again.
- **From Copilot CLI:** a reached limit and a cold cache come from the code that writes the text, and are not calculated a second time.
- **Not taken from Codex:** the points of the last prompt as text also with no cost. The default answer to a new part is no, and the new share of the limit shows already.
- **Dropped by both reviewers and here:** only still poses, with no motion. The acceptance criteria ask for the motion.
- **Added by Claude:** the draw starts the move of a new state, because no event tells that a turn started or that the cache got cold. The race goes 70 columns at most, as in the trial. No card with details shows while it runs.
- **Test changed on purpose:** "with the option water the band has every part that fits, at each width" in `plugins/runway/tests/runway.test.ts`. An agent runs in it, and it expects the calm wisp alone. By the table above, a small flame is beside the wisp there now.
- **Added by the plan review:** each surface has its own state and its own move, and an event plays only where the wisp shows when it starts. The costly prompt follows the rise that starts the burn today. Each state has a described move. A draw from before `/clear` starts nothing.
- **One exception, chosen in the plan review:** in the first turn, and after a compaction, the band has no `cache warm`, and the wisp shows the running turn all the same. Claude Code says in words that it works, and a calm wisp would be a wrong sign.
- **Added by the code review:** a costly prompt does not end a race. The limits of an answer can come just before the end of its turn, and then the race wins, as for both events at once. This is the one exception to "a new event ends the animation before it".

Analyze: clean after 9 passes; left: none

Plan review: 3 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract

Spec: .specify/specs/223-wisp-acts-out-session/

***

**Comment** by `tmathura`, 2026-12-27T09:57:05Z, https://github.com/tmathura/claude-runway/issues/223#issuecomment-8117455175

Plan review round 1 (2026-12-27): Codex needs-attention, 3 findings; Copilot CLI needs-attention, 3 findings

fixed: Codex, Copilot CLI: a surface that draws later could start or end the move of another surface: each surface has its own move now, with tests for a later surface

fixed: Codex, Copilot CLI: the limit of the costly prompt was not exact: it is the shown rise that starts the burn today, rounded to one decimal, with the use of other sessions

fixed: Codex: the criterion on timers did not fit next to the pulse of the end time: it now says that no timer of the wisp is left, with a test next to a pulse

fixed: Copilot CLI: the calm wisp with no reading did not fit the band of today: with no part at all there is no band and no wisp, as today, and the function for the state gives calm

***

**Comment** by `tmathura`, 2026-12-27T10:01:29Z, https://github.com/tmathura/claude-runway/issues/223#issuecomment-8117533621

Plan review round 2 (2026-12-27): Codex needs-attention, 4 findings; Copilot CLI needs-attention, 3 findings

fixed: Codex: a surface with a survey could join an event late: an event knows its surfaces from the start and forgets each one that draws without the wisp

fixed: Codex: an old draw could start a move after `/clear`: a draw from before it starts nothing and changes no state

fixed: Codex, Copilot CLI: a running turn with no `cache warm` in the band: the spec names this as the one exception and gives the reason. The wisp shows the running turn there too, because a calm wisp would be a wrong sign

fixed: Codex: one missing reading next to other readings: it counts for no state, and the other parts still do

fixed: Copilot CLI: the function for the state also gets `isWorking`

fixed: Copilot CLI: the moves were not described: the table of the states has a move for each one, also the shake of the red wisp, and the tests read the frames

fixed: Copilot CLI: tests for another number of agents, and for a new state during the start of another one

***

**Comment** by `tmathura`, 2026-12-27T10:05:52Z, https://github.com/tmathura/claude-runway/issues/223#issuecomment-8117615317

Plan review round 3 (2026-12-27): Codex needs-attention, 4 findings; Copilot CLI needs-attention, 2 findings

fixed: Codex: a draw during the write of `/clear` could start a move that goes on after it: the moves end once more when the states are forgotten

fixed: Copilot CLI: the success criterion did not name the scenes of each move: it does now. The task had it already

rejected: Codex: an older draw that ends after the draw of a survey can bring the surface back: rare case: two draws of one surface have to overlap in some milliseconds. The next draw puts it right, and a move ends by itself in 2 seconds. The same point was rejected in #222

rejected: Codex: a change of the view that runs again starts the event again: rare case: the second run comes some milliseconds after the first one. The burn and the emptying bar of today do the same, and the issue asks to use their `play`

rejected: Codex: the race can cover a calm 5-hour part whose burn is red or yellow for a moment: by design: a yellow or red part is one with that tone, as in the issue. The burn ends after 0.9 seconds, and the race reaches the first part of the row later than that in a band with all its parts

rejected: Copilot CLI: `works` with no `cache warm` in the band breaks the rule that the wisp is never the only sign: by design: the issue also asks that the wisp follows `isWorking`. The two rules differ in the first turn only, or after a compaction. A calm wisp would be a wrong sign there, and Claude Code says in words that it works. The spec names the exception
