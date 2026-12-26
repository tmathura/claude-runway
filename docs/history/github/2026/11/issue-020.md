---
kind: "issue"
number: 20
title: "Empty the bar in steps when a limit window resets"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-11-14T23:36:26Z"
closed_at: "2026-12-26T12:15:37Z"
url: "https://github.com/tmathura/claude-runway/issues/20"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Decisions (2026-11-15)","Notes for the run","Plan comparison"]
---

# Issue #20: Empty the bar in steps when a limit window resets

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-11-14T23:36:26Z, https://github.com/tmathura/claude-runway/issues/20

## Problem

A reset of a usage limit is easy to miss in the band. When the 5-hour or the 7-day window starts again, the bar and the share jump to their new low value on the next reading, with no sign that a reset happened.

## Expected behaviour

When a reading shows that a limit window started again, its bar empties in a few steps over 1 to 2 seconds, down to the new share. Then the band is still again.

## Solution requirements

- A reset is seen from the readings the mod already has: for the same window, the reset time is later than before and the share is lower. Say the exact test in the plan. A share that goes down with the same reset time is not a reset.
- The animation changes only the cells of the bar (`CELLS`, `plugins/runway/hooks/lib/limits.ts`). The share, the time and the width of the row show their new values from the first frame, so nothing moves sideways.
- A fast timer runs only during the animation and is cancelled when it ends. At any other time the mod makes no extra redraw.
- It applies to the `5h` and the `7d` part. If both reset in one reading, both animate together on one timer.
- A new session that starts after a reset shows no animation: there is no earlier reading in that session.
- A run with no person at the prompt starts no timer.
- `/clear`, a resume, the end of the session and a new reading during the animation: the timer is cancelled, and no timer is left over.
- If another ticket already added a shared way to run a short animation in the band, use it.
- No network request, no file read and no file write.
- Update `docs/configuration.md` and `docs/architecture.md`.

## Acceptance criteria

- [ ] After a reading with a later reset time and a lower share for a window, the bar of that part goes down in steps over the set time and ends at the new share.
- [ ] The text of the share and of the time is the new value in every frame.
- [ ] A lower share with the same reset time starts no animation.
- [ ] The first reading of a session starts no animation.
- [ ] After the animation, after `/clear`, and after the end of the session, no animation timer is left.
- [ ] A run with no person at the prompt starts no animation.
- [ ] Hooks tests cover the cases above with the test clock, and `node --test` tests cover the pure function that gives the bar of a frame.
- [ ] The change is a minor release, with its `CHANGELOG.md` entry.


## Decisions (2026-11-15)

- **The test for a reset:** for the same window, the new reading has a later `resetsAt` than the reading before it in this session, and a lower `percentUsed`.
- **The frames:** the bar goes from the old number of filled cells to the new one, one cell for each frame, 150 milliseconds apart. With 8 cells that is 1.2 seconds at most.
- Use the shared way to animate from #18.

## Notes for the run

- Planning mode: Spec Kit spec flow. Release: minor.

Depends on #18

## Plan comparison

Copilot CLI wrote a plan from this issue alone, before it saw Claude's plan. The plan of Codex is missing: it is at its usage limit until 2026-12-30.

- **Agreed:** a reset is a reset time that is one minute or more later, with a lower share; a pure function finds the resets of both windows; one cell for each frame of 150 ms, with `play` from #18; one timer for both bars; only the number of filled cells is replaced, so the text and the width come from the new reading; a start in the change of the view at the three places that bring limits; the guards of #18 and #19 (a person at the prompt, the counter); a `try`; the end at `/clear`, a resume, a new start and the end of the session.
- **Different, the reading before it:** Copilot CLI adds a flag, so that only a reading that this session got itself counts as the earlier one. Claude's plan takes the limits that the band showed, also when another session saved them. The person saw that bar, and a new session takes no saved limit whose reset time has passed.
- **Different, a new reading during the animation:** Copilot CLI ends the animation at each new reading. Claude's plan ends it only when the reading has another share or reset time for a window that empties. Claude Code sends the same limits again after each answer, and that would cut the animation short.
- **Different, the place of the code:** Copilot CLI makes a new file for it. Claude's plan puts it in `lib/limits.ts`, which has the cells of the bar already.
- **Different, the release:** Copilot CLI says 0.6.0. That version is #19, so this one is 0.7.0.
- **Taken from Copilot CLI:** a test for a bar that goes from 8 cells to 0.

Analyze: clean after 3 passes; left: none

Plan review: 1 round, Copilot CLI needs-attention, Codex not available (usage limit); exit: no finding changed a requirement or a contract

Spec: .specify/specs/020-empty-bar-at-reset/

***

**Comment** by `tmathura`, 2026-12-26T11:52:41Z, https://github.com/tmathura/claude-runway/issues/20#issuecomment-8092288160

Plan review round 1 (2026-12-26): Copilot CLI needs-attention. Codex: not available (usage limit).

fixed: Copilot CLI: the spec does not say if a limit whose reset time has passed still counts as the reading before: wording only: the view keeps that reading and only hides its part. The spec says so now, and T006 has a test for a reading that comes some time after the end of the old window

fixed: Copilot CLI: FR-001 leaves out the case of the same number of cells, and no text names a reading that has lost the window: wording only: the first was in story 2 and is now in FR-001 too; FR-006 and T005 name the second

rejected: Copilot CLI: a rise from 4% to 5% during the animation cuts it short: by design: this issue says that a new reading during the animation cancels the timer. Only a reading with the same limits lets it go on

loop ended: no finding changed a requirement or a contract
