# Feature Specification: Add an option to count only workdays in the 7-day pace

**Feature Branch**: `feature/215-count-only-workdays`
**Created**: 2026-12-27
**Status**: Draft
**Input**: GitHub issue #215, "Add an option to count only workdays in the 7-day pace".

## Why an option

Principle III asks for a reason before the mod gets an option. A person who works from Monday to Friday gets a warning
in a normal week, and learns to ignore the colour. No figure tells the mod which days a person works, so the mod cannot
find this out. A default for all cannot be right: the present one is wrong for that person, and the other one is wrong
for a person who works each day.

## Clarifications

### Session 2026-12-26 (the owner, in the issue)

- One switch, off by default: Monday to Friday, whole days, in the time zone of the computer. No other choice.
- Use at the weekend still counts. Only the time of the pace stands still.

### Session 2026-12-27 (planning)

- `ends in` stays a real time, so that a person can compare it with the time to the reset. Red still means an end within
  24 hours, but counted in workday time ([research.md](research.md) §2).
- The forecast starts after 24 hours of workday time ([research.md](research.md) §3).
- This is a minor release, because the mod gets an option.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A normal workweek gives no warning (Priority: P1)

A person who works from Monday to Friday turns the option on. A use that lasts the week then stays calm.

**Why this priority**: it is what the issue asks for.

**Independent Test**: a window from Monday 00:00 to the next Monday 00:00, 45% used on Wednesday 12:00. With all days
this ends before the reset. With workdays it does not.

**Acceptance Scenarios**:

1. **Given** the option is on, **When** half of the workday time of the window has passed and 45% is used, **Then** the
   `7d` part is calm, its bar is on pace, and it says `~90% at reset`.
2. **Given** the option is on and the same share used, **When** the time goes from Saturday 00:00 to Monday 00:00 and
   the window has not reset, **Then** the bar, the colour, the share at the reset and the moment at which the limit ends
   stay the same.
3. **Given** the option is on, **When** the forecast ends in a weekend or exactly at its start, **Then** the end is on
   Monday at the same distance in workday time.
4. **Given** the option is off, **When** the band draws, **Then** it is the same as without this feature.

### Edge Cases

- The window is the 168 hours before the reset, as today, also in a week with a change of summer time.
- A window that starts in the middle of a day: only the rest of that day counts.
- A window that resets in a weekend, or at its end: at the reset the part goes, as today.
- A window that starts in a weekend: no time has passed until Monday 00:00. The bar then shows only the share used, and
  the forecast has not started. Yellow at 90% and red at 100% stay.
- A day of 23 or 25 hours, at a change to or from summer time, counts with its real length.
- The moved end is after the reset: no `ends in`, because the limit lasts.
- A reset more than 7 days away, as with a wrong clock: no time has passed, as today.
- A limit with no reset time that can be read: as today.
- The `5h` part: the same with the option on and off, also in a weekend.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The mod MUST have one option in `/config`, off by default, that makes the time in the pace of the 7-day
  limit count Monday to Friday only, as whole days in the time zone of the computer.
- **FR-002**: With the option on, the bar, `ends in`, the colour and `~N% at reset` of the `7d` part MUST use the
  workday time that has passed and the workday time of the whole window.
- **FR-003**: `ends in` MUST show the real time until the end. An end that falls in a weekend, or exactly at its start,
  MUST move to the next workday. It shows only when that end is before the reset.
- **FR-004**: Where a rule of the `7d` part compares the time until the end with 24 hours, the mod MUST count workday
  time.
- **FR-005**: With the option on, the forecast MUST start when 24 hours of workday time have passed and 15% is used.
  Before that, from one tenth of the workday time of the window and 5% used, only an end within 24 hours of workday time
  counts.
- **FR-006**: The time to the reset and the share used MUST stay the real figures. The text and the colours of the `5h`
  part MUST NOT change. Its place in the row, and whether it has room, follow the colour and the width of the other
  parts, as today.
- **FR-007**: With the option off, the band MUST be the same as without this feature.
- **FR-008**: The message for a red `7d` part MUST follow the same option as the band.
- **FR-009**: The docs MUST describe the option and how to turn it on. Both `NOTICE` files MUST credit
  token-weather-usage for the idea.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: No present test changes, and all pass with the option off.
- **SC-002**: With the same share used, at each hour from Saturday 00:00 to Monday 00:00 before the reset, the `7d` part
  has the same bar, colour and end.
- **SC-003**: The tests cover a start in the middle of a day, a weekend at each end of the window, and both changes of
  summer time.
