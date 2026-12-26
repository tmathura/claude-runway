---
kind: "issue"
number: 19
title: "Pulse the recent pace figure while the pace is high"
state: "closed"
state_reason: "completed"
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-11-14T23:36:23Z"
closed_at: "2026-12-26T11:33:27Z"
url: "https://github.com/tmathura/claude-runway/issues/19"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Decisions (2026-11-15)","Notes for the run","Plan comparison"]
---

# Issue #19: Pulse the recent pace figure while the pace is high

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-11-14T23:36:23Z, https://github.com/tmathura/claude-runway/issues/19

## Problem

#17 adds the recent pace of the 5-hour limit to the band, with a warning colour when the pace is high. A colour alone is easy to overlook while the owner types, because the band never moves.

## Expected behaviour

While the recent pace of the 5-hour limit is high, the pace figure pulses slowly between its warning colour and dim. When the pace is normal again, the figure is still.

## Solution requirements

- "High" is the same test that #17 uses for its strongest warning colour. Add no second threshold.
- The pulse is slow: say in the plan how many redraws a minute, and keep it well below the limit that Claude Code gives for the band. Only the style changes, never the text or the width.
- The timer for the pulse runs only while the pace is high. It is cancelled as soon as the pace is normal, and by `/clear`, a resume and the end of the session.
- A run with no person at the prompt starts no timer.
- Say in the plan whether the pulse stops by itself after some time when the owner does nothing (for example after a few minutes), so that an idle session does not redraw with no end.
- If another ticket already added a shared way to run an animation in the band, use it.
- No network request, no file read and no file write.
- Update `docs/configuration.md` and `docs/architecture.md`.

## Acceptance criteria

- [ ] With a high recent pace, the style of the pace figure changes between two values on the pulse timer, and the text stays the same.
- [ ] With a normal pace, there is no pulse and no extra timer.
- [ ] When the pace goes from high to normal, the pulse timer is cancelled.
- [ ] After `/clear` and after the end of the session, no pulse timer is left.
- [ ] A run with no person at the prompt starts no pulse.
- [ ] Hooks tests cover the cases above with the test clock.
- [ ] The change is a minor release, with its `CHANGELOG.md` entry.



## Decisions (2026-11-15)

- **What pulses:** the `ends in` text of the `5h` part, when the recent pace (not the average pace) gives its value and it is in the alert range. #17 has one pure function for this test.
- **The pulse:** one change of style every 1.5 seconds, between the error colour and dim.
- **It stops by itself** after 2 minutes with no new reading. A new reading that is still high starts it again.
- Use the shared way to animate from #18.

## Notes for the run

- Planning mode: Spec Kit spec flow. Release: minor.

Depends on #18

## Plan comparison

Copilot CLI wrote a plan from this issue alone, before it saw Claude's plan. The plan of Codex is missing: it is at its usage limit until 2026-12-30.

- **Agreed:** "high" is the test that the mod has already (`limitEnd`); only the style of the `ends in` text changes; `play` from #18 gets the time between two frames as an argument; one step every 1.5 seconds, 40 redraws a minute; an end after 2 minutes; a start only when the timer of 30 seconds runs; the end at `/clear`, a resume, a new start and the end of the session; the counter of #18 for an event that ends late; a reading that another session saved counts too; release 0.6.0.
- **Different, a pace that gets normal as time passes:** Copilot CLI looks at the view and the clock again at each step. Claude's plan counts the steps at the start of the pulse. Between two readings only the time changes, so the count is exact, and no step waits for a read that can end after `/clear`.
- **Different, the 2 minutes:** Copilot CLI always runs 80 steps. Claude's plan counts from the time of the newest reading, so a reading of another session that is one minute old gives 40.
- **Different, the start:** Copilot CLI reads the view again after the write. Claude's plan starts the pulse in the change of the view, as the burn does.
- **Different, a new reading:** Copilot CLI starts the 2 minutes again after each answer and each measure. Claude's plan does so only when the event brought a new reading for the recent pace, as the decision in this issue says.
- **Taken from Copilot CLI:** a test with the burn and the pulse at the same time.

Analyze: clean after 6 passes; left: none

Plan review: 1 round, Copilot CLI needs-attention, Codex not available (usage limit); exit: no finding changed a requirement or a contract

Spec: .specify/specs/019-pulse-recent-pace-figure/

***

**Comment** by `tmathura`, 2026-12-26T11:12:57Z, https://github.com/tmathura/claude-runway/issues/19#issuecomment-8091574995

Plan review round 1 (2026-12-26): Copilot CLI needs-attention. Codex: not available (usage limit).

fixed: Copilot CLI: the plan can be read as if only the tick of 30 seconds starts the pulse: wording only: the plan now says that the change with the new reading starts it at once, and that the timer of 30 seconds only shows that a person is at the prompt

fixed: Copilot CLI: FR-007 forbids to read a file, but the mod reads the saved limits already: wording only: it now says that the pulse adds no request and no read or write of a file

loop ended: no finding changed a requirement or a contract
