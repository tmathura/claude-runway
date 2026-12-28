---
kind: "issue"
number: 257
title: "Give the red wisp a tall flame"
state: "closed"
state_reason: "completed"
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-28T07:59:46Z"
closed_at: "2026-12-28T08:18:58Z"
url: "https://github.com/tmathura/claude-runway/issues/257"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #257: Give the red wisp a tall flame

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-28T07:59:46Z, https://github.com/tmathura/claude-runway/issues/257

## Problem

The red wisp looks as if its top is cut off. The owner saw it on 2026-12-28 in version 1.0.0, in a normal terminal, while the `7d` part was red and three agents ran.

Nothing is cut off. The drawing itself is flat (`plugins/runway/hooks/lib/wisp.ts:68`): the top row of dots is empty, and its three tips all have the same height.

```
..............
...AA.AA.AA...
..AAEEBBEEAA..
.AABEEBBEEBAA.
.AAAEEBBEEAAA.
...ABBBBBBA...
```

The calm wisp, the yellow wisp and the wisp of a costly prompt use the top row, so only the red one looks cut. The sleeping wisp is flat too, but on purpose, because it sleeps.

## Expected behaviour

The red wisp has a tall flame in the middle and a small one on each side. It uses the whole height of its place. The owner agreed to this drawing in chat on 2026-12-28:

```
......AA......
...A.AAAA.A...
..AAEEBBEEAA..
.AABEEBBEEBAA.
.AAAEEBBEEAAA.
...ABBBBBBA...
```

## Solution requirements

- Change only the two top rows of the red drawing. The eyes, the colours, the size, the place and the moves stay the same.
- The rule of two colours in a cell holds (`docs/wisp.md`).
- Without colour, the red wisp does not look the same as another drawing of the wisp.
- Every other drawing stays the same.
- The pictures that show the red wisp are made again from the drawing, and `docs/wisp.md` describes the new top.
- Two tests change on purpose, because they hold the top of the red wisp: `EXPECTED.red` in `tests/wisp.test.ts` and `POSES.red` in `plugins/runway/tests/runway.test.ts`.
- Release: 1.0.1, a fix of the look.

## Acceptance criteria

- [ ] The red wisp has the two top rows above, and a dot in the top row.
- [ ] The band shows this drawing in the red state, also while it shakes, and in the first frames of the state "a limit is reached".
- [ ] No other drawing changed.
- [ ] `docs/wisp.svg` and `docs/wisp-states.svg` show the new drawing, and the test that compares the pictures with the drawings passes.
- [ ] `docs/wisp.md` describes the top of the red wisp as it is now.

## Plan comparison

The plans of Codex, Copilot CLI and Claude agree: change the two top rows of the red drawing, change the test that holds them, make the pictures again, change one line of `docs/wisp.md`, and release 1.0.1. The red state, its shake and the first frames of a reached limit use the drawing by its name, so they follow.

- **From Codex:** `POSES.red` in `plugins/runway/tests/runway.test.ts` holds the characters of the old top, so it changes too.
- **Dropped from the plan of Codex:** a new check of the first frames of a reached limit in the hooks tests. `tests/acts.test.ts` holds already that these frames are the red drawing.
- **Rejected by Claude:** the three tips one row higher. The red wisp would then look almost the same as the wisp of a costly prompt.
- **Added by the plan review:** a look at the red wisp in a hidden terminal before the commit (T007), and clearer scenarios: a cold cache alone still gives the sleeping wisp, and with less motion a reached limit shows the ember at once.

Analyze: clean after 2 passes; left: none
Plan review: 1 rounds, Codex needs-attention, Copilot CLI approve; exit: no finding changed a requirement or a contract

Spec: .specify/specs/257-give-red-wisp-tall-flame/

***

**Comment** by `tmathura`, 2026-12-28T08:06:02Z, https://github.com/tmathura/claude-runway/issues/257#issuecomment-8143731899

Plan review round 1 (2026-12-28): Codex needs-attention, 2 findings; Copilot CLI approve

fixed: Codex: the scenarios promise the red drawing for every red part and every reached limit, but a cold cache alone gives the sleeping wisp, and less motion shows the ember at once: the scenarios now name the red state and the move, and the edge cases name both exceptions

fixed: Codex: no task looks at the red wisp in a terminal: T007 does, before the commit

***

**Comment** by `tmathura`, 2026-12-28T13:13:13Z, https://github.com/tmathura/claude-runway/issues/257#issuecomment-8151409806

Release 1.0.1 without a band reading: on 2026-12-28 Claude asked the owner in chat to compare the band of 1.0.1 with `/usage`, `/context` and `/cost`. The owner was away and answered to get it done without them, in the same way as the release before (decision record 0025).

So 1.0.1 is published without a reading of its own band. This holds for 1.0.1 only. The version changes two rows of dots of one drawing, and nothing in the functions that make the figures. The owner compared the figures of 0.19.0 on 2026-12-27, and they were right. The other steps of the release run passed.

***

**Comment** by `tmathura`, 2026-12-28T13:17:10Z, https://github.com/tmathura/claude-runway/issues/257#issuecomment-8151521022

After the release of 1.0.1 was published, the owner answered on 2026-12-28 that the numbers of the band are right. Step 3 of the run table on PR #258 is now `pass`.
