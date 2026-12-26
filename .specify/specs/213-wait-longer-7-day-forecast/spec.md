# Feature Specification: Wait longer before the 7-day forecast warns

**Feature Branch**: `feature/213-wait-longer-7-day-forecast`
**Created**: 2026-12-27
**Status**: Implemented
**Input**: GitHub issue #213, "Wait longer before the 7-day forecast warns".

## Clarifications

### Session 2026-12-27 (planning)

- The forecast of the `7d` part starts after one full day and 15% used. Before that, only an end within 24 hours
  counts ([research.md](research.md) §1 and §2).
- This is a minor release, because the change shows in the band ([research.md](research.md) §3).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A busy first day does not warn about the week (Priority: P1)

A person works a lot on the first day of the 7-day window. The `7d` part stays calm, because one day says little about
the other six.

**Why this priority**: it is what the issue asks for. Today the part turns yellow and moves to the front of the band.

**Independent Test**: draw the `7d` part early in the window and read its tone and its text.

**Acceptance Scenarios**:

1. **Given** a 7-day window that started 17 hours ago with 11% used, **When** the band draws, **Then** the `7d` part is
   calm and shows no `ends in`.
2. **Given** a 7-day window that started more than one day ago with less than 15% used, **When** the band draws,
   **Then** the part is calm and shows no `ends in`.
3. **Given** a 7-day window that started exactly one day ago with 15% used, **When** the band draws, **Then** the part
   is yellow and shows `ends in 5d16h`.

---

### User Story 2 - A real emergency on the first day still warns (Priority: P1)

A person uses the week's limit so fast that it ends within 24 hours. The part is red, also on the first day, from the
moment one tenth of the window (16 hours 48 minutes) has passed. Before that there is no forecast at all, as today.

**Why this priority**: without it, the longer wait would hide the one early warning that matters.

**Independent Test**: draw the `7d` part on the first day with a pace that ends it just within, and just after, 24 hours.

**Acceptance Scenarios**:

1. **Given** a 7-day window that started 17 hours ago with 50% used, **When** the band draws, **Then** the part is red
   and shows `ends in 17h`.
2. **Given** a 7-day window on its first day whose pace ends the limit in more than 24 hours, **When** the band draws,
   **Then** the part is calm and shows no `ends in`.
3. **Given** a 7-day window that started less than 16 hours 48 minutes ago with 50% used, **When** the band draws,
   **Then** the part is calm and shows no `ends in`.

### Edge Cases

- Less than one tenth of the window has passed, or less than 5% is used: no forecast at all, as today.
- The pace ends the limit at the reset or after it, for example 15% used after 48 hours: no forecast, as today.
- A red part on the first day can turn calm, and then yellow after one full day, when the person stops working. With 45%
  used after 17 hours the end is in 20 hours 46 minutes. After 20 hours it is in more than 24 hours, so FR-002 does not
  count it. This follows from the rule of the issue, and it is accepted.
- 90% used or more: at least yellow, as today, whatever the forecast says.
- 100% used: red with `reached`, as today.
- A limit with no reset time: no forecast, as today.
- The `5h` part: the same result as before in every case.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The average-pace forecast of the 7-day limit MUST start when one full day of the window has passed and 15%
  is used, both or more. In every case an end MUST count only when it is before the reset.
- **FR-002**: Before that start, the forecast of the 7-day limit MUST count only when one tenth of the window has passed,
  5% is used, and the pace ends the limit in 24 hours or less.
- **FR-003**: The 5-hour limit MUST give the same result as before.
- **FR-004**: The other states of the 7-day limit MUST stay: yellow at 90% used, red when the limit is reached or its
  forecast ends in 24 hours or less.
- **FR-005**: The mod MUST NOT get an option for this.
- **FR-006**: `docs/configuration.md` and the mod's README MUST give the start values of each limit.
- **FR-007**: `NOTICE` MUST credit the mod that the start values come from.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The example of the issue (17 hours, 11%) gives a calm part. In 0.7.0 it is yellow.
- **SC-002**: Each test on `main` passes with no change of its expected result.
