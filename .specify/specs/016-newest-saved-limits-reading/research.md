# Research: Show the newest saved limits reading in every open session

Decisions for #16. The plan comparison is in the issue.

## §1 Two times in the view (2026-12-25)

**Decision**: the view gets `limitsAt` (the time of the shown limits) and `ownAt` (the time of the last limits that
this session got). The shown limits are the session's own when the two are equal.

**Rejected**: one time. The session could not tell its own limits from a record that it took, and FR-009 needs that.

## §2 The limits at the start have no time (2026-12-25)

**Decision**: limits that `$.session.usage()` gives at the start get no time, because no answer of this session brought
them. A saved record with a time then replaces them at the first tick. That is right: each answer saves its limits, so
the record is never older than the last answer of any session. The limits of a saved record that the start shows keep
the time of the record.

The one gap: a last answer whose limits have no reset time is not saved, so an older record can replace it after a
restart. No account with that was seen.

**Rejected**: the time of the start. It would make an old figure look new, and hide a newer record.

## §3 A measure that does not name `rateLimits` (2026-12-25)

**Decision**: it changes the shown limits only while they are the session's own, and it gives no new time and no save.
Changed 2026-12-26: after an empty own list it brings no limits back (FR-009). So nothing changes from today for a
session on its own whose account has limits, and a newer record is not replaced by an older figure.

**Rejected**: such a measure never changes the limits. A share that moved less than a whole point would then not show
until the next answer.

## §4 Two events at the same moment (2026-12-25, changed 2026-12-26)

**Decision**: read the record, compare the times, then write. Between the read and the write another session can save.
The record then holds the older one of two answers that came within milliseconds, until the next answer. In the same
way, an event that takes the limits away can delete a record that was saved in these milliseconds. What an event saves
or deletes comes only from its own change of the view. It skips a save when a later event of the session brought
limits since, because that one saves or deletes for itself. The time of that later event is in a variable of the
module: every read of `$.state` inside one event shows the same moment, so a second read of the view would not see it.

**Rejected**: a write that checks and sets in one step (`ifVersion` of the store). It needs a read with a version, a
loop that tries again and a new stand-in for the store in the tests, for a case that corrects itself.

**Rejected** (2026-12-26): look at the view again before the delete. A measure with old limits, or limits that are
never saved, can be in the view by then, and the wrong record is saved or stays.

## §5 The read that is skipped (2026-12-25)

**Decision**: a session that saved its own reading since the last tick does not read on this tick, as the owner decided.
A record that another session saves just before that tick shows one tick later, so the bound is 60 seconds.

**Rejected**: read on each tick. It is simpler, but the owner chose fewer reads.

## §6 A time in the future (2026-12-25)

**Decision**: a saved time later than now counts as no time. The next answer replaces such a record.

**Rejected**: trust the time. A record that was saved while the clock was wrong would block each save until that time.

## §7 A session with no limits (2026-12-26)

**Decision**: when the last answer of a session said that its account has no limits, the session takes no record. An
API key in one project and a subscription in another one are then both right. A later answer with limits ends this.

**Rejected**: take each later record. The session would show the limits of another account, with `≈` at a real cost.

## §8 The time of a turn (2026-12-26)

**Decision**: the limits of a turn get the time of its end, as the owner decided. A long answer can bring them some
time before that. When another session saves a newer reading in between, the older one wins until the next answer.

**Rejected**: keep the time of an earlier measure when the figures are equal. Equal figures can also be a new reading.

## §9 Shown limits with a time in the future (2026-12-26)

**Decision**: on a tick, a `limitsAt` later than now counts as no time. After the clock was set back, the next record
with a usable time is shown.

**Rejected**: trust `limitsAt`. An idle session would then keep its old share until the clock passes that time again.

## §10 The limits left, and a later record is there (2026-12-26)

**Decision**: the record stays. Another session saved it after this event, so it is the newer reading (FR-003).

**Rejected**: always delete it, as version 0.1.2 does. The reading of another session would be lost until its next
answer.
