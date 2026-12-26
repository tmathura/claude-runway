# Research: Pulse the recent pace figure while the pace is high

Decisions for #19. The plan comparison is in the issue.

## §1 The end of the pulse is known at its start (2026-12-26)

**Decision**: when a reading comes, a pure function counts the steps of 1.5 seconds for which the pace stays high, 80 at
most. Between two readings only the time changes, so the count is exact. The pulse then runs that number of steps and
ends by itself, with the same function as the burn of #18.

**Rejected**: look at the view on each step. The view and the clock are read with a wait, so a step could end after
`/clear` had stopped the timer, and start it again.

The 2 minutes count from the time of the newest reading. For a reading that another session saved, up to a minute has
passed already.

## §2 Which event starts it (2026-12-26)

**Decision**: a change of the view that brings a new newest reading for the recent pace. Time alone never makes the
pace high: the end moves away as time passes. The end from the average pace moves away more slowly, so it can only
take over from the recent one.

An event that changes the limits but brings no such reading, for example an old lower share, ends the pulse when the
pace is not high any more, and leaves it alone otherwise.

`/clear` keeps the readings. It ends the pulse, and no event but a new reading starts it again.

## §3 One change every 1.5 seconds (2026-12-26)

The owner set it in the issue. That is 40 redraws a minute. Claude Code draws a band ten times a second at most.

Decision record 0017 allows no constant animation. The pulse starts on an event and has an end, so it fits. It lasts
longer than the other ones, because it is a warning that a person must notice while typing.

The mod cannot read the setting for less motion of a person (see #18). The step is slow, far under the three flashes a
second that accessibility rules allow.

## §4 Changes while building (2026-12-26)

- An event can be older than the newest reading, for example an answer that took long to read its figures. The steps
  then count from the later of the two times. **Rejected**: always count from the time of the event, as first planned:
  the pace has no end at that time, so an old event would stop a good pulse.
- A dim step shows only while the pace is high at the moment of the draw. **Rejected**: trust the count alone: the
  clock can pass the end of a high pace between two steps.
