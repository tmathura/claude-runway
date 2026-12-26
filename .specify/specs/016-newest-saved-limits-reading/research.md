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
So nothing changes from today for a session on its own, and a newer record is not replaced by an older figure.

**Rejected**: such a measure never changes the limits. A share that moved less than a whole point would then not show
until the next answer.

## §4 Two saves at the same moment (2026-12-25)

**Decision**: read the record, compare the times, then write. Between the read and the write another session can save.
The record then holds the older one of two answers that came within milliseconds, until the next answer.

**Rejected**: a write that checks and sets in one step (`ifVersion` of the store). It needs a read with a version, a
loop that tries again and a new stand-in for the store in the tests, for a case that corrects itself.

## §5 The read that is skipped (2026-12-25)

**Decision**: a session that saved its own reading since the last tick does not read on this tick, as the owner decided.
A record that another session saves just before that tick shows one tick later, so the bound is 60 seconds.

**Rejected**: read on each tick. It is simpler, but the owner chose fewer reads.

## §6 A time in the future (2026-12-25)

**Decision**: a saved time later than now counts as no time. The next answer replaces such a record.

**Rejected**: trust the time. A record that was saved while the clock was wrong would block each save until that time.
