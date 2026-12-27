# Research: Show the share that the 7-day limit reaches at its reset

Decisions for #214. The plan comparison is in the issue.

## §1 The figure (2026-12-27)

**Decision**: the share used, divided by the share of the window that has passed. It is the pace of `averageEnd`, so the
figure is below 100% when the limit does not end before the reset at that pace. Only at the very moment where both are
equal can the rounding of numbers give another answer. No code is added for that one moment. The number is rounded as each
other share, with 99 as the highest.

**Rejected**: the start of the early forecast (16 hours 48 minutes and 5%). It counts only for an end within 24 hours,
and a week with such an end never shows the figure.

## §2 A narrow row (2026-12-27)

**Decision**: the figure is an extra text of the part, next to its other texts. The layout first fits the parts as today,
without it. Then it adds the figure when the whole text fits in the room that is left. So the figure cannot change which
parts show.

**Rejected**: the figure as a normal text of the part. It is 14 characters long, and pushes out another part in many
bands. **Rejected**: the figure only when every part fits with it. That is no shorter, and it hides the figure in a
narrow band that has room left.

## §3 The 5-hour part (2026-12-27)

**Decision**: the `5h` part does not get the figure. Its window is short, and its recent pace says more than the average.
The issue asks to start with `7d`.
