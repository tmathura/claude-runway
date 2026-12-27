# Research: Add an option to count only workdays in the 7-day pace

Decisions for #215. The plan comparison is in the issue.

## §1 The time (2026-12-27)

**Decision**: a new pure file, `hooks/lib/workdays.ts`, with two functions: the workday time between two moments, and
the moment at which a given workday time has passed. Both go from one local midnight to the next with `new Date(year,
month, day)`, so a day of 23 or 25 hours has its real length. A small test mod showed on 2026-12-27 that the code of a
mod uses the time zone of the computer, with summer time.

**Rejected**: five sevenths of the time. It moves on in a weekend. **Rejected**: days of 24 hours each. It is wrong in a
week with a change of summer time.

## §2 What `ends in` shows, and what red means (2026-12-27)

**Decision**: `ends in` is the real time until the end, as the time to the reset next to it. The rule for red, and the
rule for an early end, compare the workday time until the end with 24 hours.

Example: Friday 18:00, and 8 hours of workday time until the end. The part is red and says `ends in 2d8h`, which is
Monday 02:00. With no more use, the end moves on until Saturday 00:00, because the rest of Friday passes too. Then the
colour and the moment of the end stay the same until Monday 00:00.

**Rejected**: `ends in 8h`, as Codex planned. It is steady in the weekend, but a person reads it as Saturday 02:00.
**Rejected**: the real time for the colour. The part would turn from yellow to red on Sunday, while nothing changed.

## §3 The start of the forecast (2026-12-27)

**Decision**: 24 hours of workday time, which is one full workday, as the present rule is one full day. The part of the
window that must have passed is then about one fifth, not one seventh. The early rule keeps one tenth of the window: 12
hours of workday time in a usual week, and an hour of summer time moves it by six minutes.

## §4 The way in (2026-12-27)

**Decision**: `userConfig.workdays` in `plugin.json`, a boolean with the default `false`. `runway.ts` gives it to the
pure functions as an argument. It is no field of the view, so nothing is stored for it.
