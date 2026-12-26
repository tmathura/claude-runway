# Research: Empty the bar in steps when a limit window resets

Decisions for #20. The plan comparison is in the issue.

## §1 The test for a reset (2026-12-26)

**Decision**: the owner's rule of the issue (a later reset time and a lower share for the same window), with "later"
meaning one minute or more. The mod already takes two reset times that are less than one minute apart as one window
(`isSameReset`). Without this, an old, lower share whose reset time is some seconds later would empty the bar.

## §2 The reading before it (2026-12-26)

**Decision**: the limits in the view just before the change. The band drew them, so the person saw that bar. They can
come from another session (#16).

A new session takes only saved limits whose reset time has not passed, so a session that starts after a reset has no
old reading, as the issue asks. The hook at the start of a session never starts the animation.

**Rejected**: count only the answers of this session. An idle session shows the limits of the others, and its bar would
then jump at a reset.

## §3 The frames (2026-12-26)

**Decision**: the owner's: one cell for each frame, 150 ms apart. From 8 cells that is 1.2 seconds. The issue also
says "1 to 2 seconds" in its first part, but the later decision sets the pace, so a reset from 3 cells takes 0.45
seconds at most.

The first frame shows the old number of cells with the new share next to it. After the last cell, the bar is the still
one.

## §4 One timer for both bars (2026-12-26)

**Decision**: one animation holds a list of the windows that reset. It runs as many frames as the longest one needs. A
bar whose cells are gone earlier is still.

## §5 The colours of the emptying cells (2026-12-26)

**Decision**: the rules of a still bar for the new reading, with more filled cells. After a reset a part is mostly
calm, so the cells are green. No new colour.
