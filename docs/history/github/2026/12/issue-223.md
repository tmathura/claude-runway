---
kind: "issue"
number: 223
title: "Let the wisp act out the state of the session"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-26T19:36:34Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/223"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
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
