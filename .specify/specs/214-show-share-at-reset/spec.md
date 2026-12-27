# Feature Specification: Show the share that the 7-day limit reaches at its reset

**Feature Branch**: `feature/214-show-share-at-reset`
**Created**: 2026-12-27
**Status**: Draft
**Input**: GitHub issue #214, "Show where the 7-day limit ends at the present pace".

## Clarifications

### Session 2026-12-27 (planning)

- Only the `7d` part gets the figure. The `5h` part stays as it is ([research.md](research.md) §3).
- The figure takes only room that is left in the row ([research.md](research.md) §2).
- This is a minor release, because the band shows a new figure.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - How much of the week is spare (Priority: P1)

A person sees in the `7d` part which share of the limit is used at the reset, at the average pace of the week.

**Why this priority**: it is what the issue asks for. Today a calm week says nothing about its end.

**Independent Test**: give a 7-day reading and read the `7d` part.

**Acceptance Scenarios**:

1. **Given** half of the week has passed and 30% is used, **When** the band draws, **Then** the `7d` part ends with a dim
   `~60% at reset`.
2. **Given** a pace for which the band shows `ends in` today, **When** the band draws, **Then** the part shows `ends in`
   and not the figure.
3. **Given** less than one full day has passed, or less than 15% is used, or the reading has no reset time, **When** the
   band draws, **Then** the figure does not show.
4. **Given** a band where all parts fit today and the figure does not, **When** the band draws, **Then** the row is the
   same as today.

### Edge Cases

- A fast pace before the forecast starts, such as 30% used just before the first full day is over: neither `ends in` nor
  the figure shows, as today.
- A pace that uses the limit up at the very moment of the reset: rounding decides between `ends in`, `~99% at reset` and
  nothing. The part never shows both.
- A share just under 100%: the figure says `~99% at reset`, never 100%.
- 90% used or more, with an end after the reset: the part is yellow as today, and the figure is dim.
- A band too narrow for all parts: the parts go as today. When there is room left after that, the figure shows.
- The `7d` part itself has no room: the figure goes with it.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The `7d` part MUST show the share that the average pace since the start of the window reaches at the reset,
  as a whole number with `~` in front of it, when that share is below 100%.
- **FR-002**: The figure MUST show only when one full day has passed and 15% is used, as the forecast of the 7-day limit.
- **FR-003**: The part MUST never show the figure and `ends in` together. The figure MUST NOT show for a limit that is
  reached.
- **FR-004**: The figure MUST be dim, and MUST NOT change the colour of the part or the order of the parts.
- **FR-005**: The figure MUST NOT push out a part or change which parts show. It shows only when the whole text fits.
- **FR-006**: The mod MUST NOT keep a new reading for it.
- **FR-007**: The mod's README and `docs/configuration.md` MUST explain the figure, the example bands MUST
  show it, and both `NOTICE` files MUST credit the idea.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Halfway through the week with 30% used, the part says `~60% at reset`.
- **SC-002**: At every width from 1 to 200 columns, the parts of the row are the same with and without the figure.
- **SC-003**: No test on `main` changes its expected result.
