# Research: Wait longer before the 7-day forecast warns

Decisions for #213. The plan comparison is in the issue.

## §1 The start values (2026-12-27)

**Decision**: one full day and 15% used, as the issue says. The owner took these values from token-weather-usage.

What a heavy first day gives (time since the start of the window, and the share used):

| Time | Used | Average pace ends the limit in | In 0.7.0 | Now |
| --- | --- | --- | --- | --- |
| 17 h | 11% | 5 d 17 h | yellow | calm |
| 17 h | 41% | 24 h 28 min | yellow | calm |
| 17 h | 50% | 17 h | red | red |
| 24 h | 14% | 6 d 3 h, after the reset | calm | calm |
| 24 h | 15% | 5 d 16 h | yellow | yellow |
| 24 h | 30% | 2 d 8 h | yellow | yellow |
| 30 h | 14% | 7 d 16 h, after the reset | calm | calm |

After one day, 14.3% is exactly the pace of the clock. So 15% used is the first whole share that can warn at that time.

**Rejected**: a warning only from 40% used, as claude-deck does. A person at 30% after one day would get no warning.

## §2 The first day (2026-12-27)

**Decision**: today's start values stay as the lowest ones for both limits. Between them and the new start, an end
counts only when it is in 24 hours or less. That is the time in which the `7d` part turns red today, so the code uses
the same value.

The lowest share of 5% never decides on its own. An end before the reset needs a share that is higher than the share of
the time that has passed, and that is one tenth or more by then. The issue keeps the value, so it stays.

**Rejected**: an earlier warning than after one tenth of the window. Both reviewers of the plan asked for it or for a
clear rule. The issue keeps the present lowest start, because an earlier reading gives a wild pace.

**Rejected**: only a later start. It is simpler, but it would hide a limit that ends today.

**Rejected**: a special case for `seven_day` in the function. A value for each window is as short, and the table of the
windows is where the other values are.

## §3 The version (2026-12-27)

**Decision**: a minor release. A user sees another band in the same situation.

**Rejected**: a patch release, which one reviewer planned. The old warning followed its documented rule, so this is a
change of behaviour and not a fix.
