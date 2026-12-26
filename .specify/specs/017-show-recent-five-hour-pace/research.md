# Research: Show the recent pace of the 5-hour limit in the band

Decisions for #17. The plan comparison is in the issue.

## §1 The span ends at the newest reading, the pace ends now (2026-12-26)

**Decision**: a new reading drops the kept ones that are more than 15 minutes older than it. The pace is the rise
divided by the time from the oldest kept reading to now.

- With a span that ends now, two readings 15 minutes apart would count for one moment only. The next redraw would drop
  the older one, and the figure of the issue's example would show for less than 30 seconds.
- With the time up to now, the end moves away while no reading comes. The average pace of today does the same. An
  idle session then does not warn of a burst that is over.

**Rejected**: a fixed rate from the oldest to the newest reading. After a burst, the band would show the same end for
15 minutes, also when nobody uses the limit any more.

## §2 The same window (2026-12-26)

**Decision**: two reset times less than one minute apart are the same window. A new 5-hour window resets hours after
the old one, so the two cases cannot be mixed up.

**Rejected**: equal texts. A source that writes a part of a second in another way would start the list again with each
reading, and the figure would never show. It was not seen; the rule costs one comparison.

Changed 2026-12-26 (code review round 1): a reading whose reset time has passed is an old figure of a long answer that
ended after the reset. It stays out. Before, it took the readings of the new window away.

**Rejected** (code review round 2): keep each reading with an earlier reset time out. After a change to an account
whose window ends earlier, that would block the new readings.

## §3 A list, not one old reading (2026-12-26)

**Decision**: a short list in the view. The oldest reading in the span changes with each new one, so one kept reading
is not enough.

## §4 No smallest share or time for the recent pace (2026-12-26)

**Decision**: the recent pace does not wait for one tenth of the window and 5% of use, as the average pace does. These
limits protect an average that starts at zero. The recent pace has its own: 2 minutes between two readings.
The issue's example is at 9.3% of the window, so the first limit would hide it.

The limit of this: a rise of one point in 2 minutes can already show an end. The owner set the 2 minutes in the issue.
The time counts up to now, so such a figure goes away again when no further rise comes.

## §5 A lower share in the same window (2026-12-26)

**Decision**: such a reading is not kept, and the kept ones stay. The share of one window only rises, so a lower one is
an older figure: the limits of a long answer get the time of its end
([016 research](../016-newest-saved-limits-reading/research.md) §8). With two sessions at work, this happens just during
a burst. While the band shows the lower share, it shows no recent pace, as the issue asks.

If Claude Code ever lowers the share of a running window, the recent pace is away for one span at most.

**Rejected**: start the list again. The late answer of one session would then take the warning away in every open
session, for at least 2 minutes.
