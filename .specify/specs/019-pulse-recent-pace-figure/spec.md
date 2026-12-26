# Feature Specification: Pulse the recent pace figure while the pace is high

**Feature Branch**: `feature/19-pulse-recent-pace-figure`
**Created**: 2026-12-26
**Status**: Implemented
**Input**: GitHub issue #19, "Pulse the recent pace figure while the pace is high".

## Clarifications

### Session 2026-12-26 (planning)

- "High" means: the recent pace gives the shown end of the 5-hour limit, and that end is in the alert range. The mod
  already has this test (`limitEnd`).
- The 2 minutes count from the time of the newest reading ([research.md](research.md) §1).
- A new reading starts the 2 minutes again only when it counts for the recent pace ([research.md](research.md) §2).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Notice a high pace while typing (Priority: P1)

A person uses the 5-hour limit so fast that it ends within 30 minutes. The text `ends in 25m` changes between red and
dim, so the person sees it without looking for it.

**Why this priority**: it is what the issue asks for.

**Independent Test**: bring readings with a high recent pace, and move the clock in steps of 1.5 seconds.

**Acceptance Scenarios**:

1. **Given** a high recent pace, **When** a new reading comes, **Then** `ends in` is red, 1.5 seconds later dim, and
   then red again, and so on. The text of the band stays the same.
2. **Given** a pulse, **When** 2 minutes pass with no new reading, **Then** the pulse stops and `ends in` is red.
3. **Given** a pulse that has stopped, **When** a new reading comes and the pace is still high, **Then** the pulse
   starts again.

---

### User Story 2 - A normal pace is still (Priority: P1)

**Independent Test**: bring readings with a normal pace, and count the redraws.

**Acceptance Scenarios**:

1. **Given** a normal pace, an end that the average pace gives, or an end in the warning range, **When** a reading
   comes, **Then** there is no pulse and no extra timer.
2. **Given** a pulse, **When** the pace is no longer high, by a new reading or because time passes, **Then** the pulse
   timer ends.
3. **Given** a pulse, **When** `/clear`, a resume, a new start of the session or its end comes, **Then** the pulse
   timer ends at once.
4. **Given** a run with no person at the prompt, **When** the pace is high, **Then** there is no pulse.

### Edge Cases

- A reading of another session that this session takes over counts with its own time. The pulse then runs for what is
  left of its 2 minutes.
- After `/clear`, the limits and their readings stay, and `ends in` stays red. The pulse starts again with the next
  reading.
- The limit is reached: there is no `ends in`, so there is no pulse.
- The burn of the share (#18) and the pulse can run at the same time. Each one has its own timer.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: While the pace is high, the style of the `ends in` text of the `5h` part MUST change every 1.5 seconds
  between the error colour and dim. It MUST start with the error colour.
- **FR-002**: The pulse MUST end 2 minutes after the newest reading of the recent pace, or as soon as the pace is not
  high any more. The text then has its still style.
- **FR-003**: A new reading of the recent pace MUST start the pulse again when the pace is high.
- **FR-004**: `/clear`, a resume, a new start and the end of the session MUST end the pulse. An event that began
  before one of them MUST NOT start it.
- **FR-005**: The text and the width of the band MUST NOT change. The order of the parts MUST NOT change either: the
  part stays an alert during a dim step.
- **FR-006**: The pulse MUST use the function for short animations from #18. A run with no person at the prompt MUST NOT
  start it.
- **FR-007**: The view MUST NOT get a new field. The pulse MUST NOT add a request, or a read or a write of a file.
- **FR-008**: The docs MUST name the pulse, its speed and its end.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The pulse makes 40 redraws a minute, and 80 at most after one reading.
- **SC-002**: An idle session makes no redraw for the pulse later than 2 minutes after its newest reading.
