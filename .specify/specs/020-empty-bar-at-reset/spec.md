# Feature Specification: Empty the bar in steps when a limit window resets

**Feature Branch**: `feature/20-empty-bar-at-reset`
**Created**: 2026-12-26
**Status**: Implemented
**Input**: GitHub issue #20, "Empty the bar in steps when a limit window resets".

## Clarifications

### Session 2026-12-26 (planning)

- A later reset time means one minute or more later. Two reset times of one window can differ by some seconds
  ([research.md](research.md) §1).
- The reading before it is the one that the band had until then, also when another session saved it
  ([research.md](research.md) §2).
- The bar goes down by one cell for each frame of 150 ms, as the owner decided. A reset from a small share takes less
  than 1 second ([research.md](research.md) §3).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See that a window started again (Priority: P1)

The 5-hour window of a person ends at 80%. With the next answer, the bar empties from 6 filled cells to 1, cell by cell,
while the share says `4%` at once.

**Why this priority**: it is what the issue asks for.

**Independent Test**: bring a reading of 80%, and after its reset time one of 4% with a new reset time. Move the clock
in steps of 150 ms.

**Acceptance Scenarios**:

1. **Given** a reading of 80%, **When** a reading of 4% with a later reset time comes, **Then** the bar shows 6, 5, 4,
   3 and 2 filled cells, 150 ms apart, and then the 1 of the new share.
2. **Given** that animation, **When** any of its frames draws, **Then** the share and the time are the new ones, and the
   row has the text and the width of a still band, but for the cells of the bar.
3. **Given** both windows, **When** one reading shows a reset of both, **Then** both bars empty at the same time on one
   timer, and the shorter one is still when it is done.

---

### User Story 2 - Nothing moves without a reset (Priority: P1)

**Independent Test**: bring each reading that is named here, and count the redraws.

**Acceptance Scenarios**:

1. **Given** a reading, **When** a lower share with the same reset time comes, **Then** there is no animation.
2. **Given** a new session, **When** its first reading comes, **Then** there is no animation.
3. **Given** a reset, **When** the old and the new share fill the same number of cells, **Then** there is no animation
   and no fast timer.
4. **Given** a run with no person at the prompt, **When** a window resets, **Then** there is no animation.

---

### User Story 3 - Nothing is left over (Priority: P1)

**Acceptance Scenarios**:

1. **Given** the animation, **When** its last frame has passed, **Then** the only timer is the one of 30 seconds.
2. **Given** the animation, **When** `/clear`, a resume, a new start of the session or its end comes, **Then** it ends
   at once.
3. **Given** the animation, **When** a reading brings another share for a window that empties, or a reset time that is
   one minute or more away, **Then** the animation ends, and the bar shows the new share at once.
4. **Given** the animation, **When** a reading brings the same limits again, also with a reset time that is some
   seconds away, **Then** the animation goes on.

### Edge Cases

- After its reset time, a limit has no part until the next reading, but the view keeps its last reading. So the bar
  then comes back with its old cells and empties.
- The new share is already high enough to warn: the emptying cells have the colours of the new part.
- A limit with no reset time never shows a reset.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A window started again when a new reading has a reset time that is one minute or more later than the one
  of the reading before it, and a lower share. This holds for the `5h` and the `7d` part. When the old share fills no
  more cells than the new one, there MUST be no animation.
- **FR-002**: The bar MUST then go from the old number of filled cells to the new one, one cell for each frame, 150 ms
  apart. The first frame MUST show with the new reading.
- **FR-003**: Only the cells of the bar MAY differ from a still band. The bar keeps its 8 cells.
- **FR-004**: Resets of both windows in one reading MUST run on one timer.
- **FR-005**: The fast timer MUST run only during the animation. `/clear`, a resume, a new start and the end of the
  session MUST cancel it. An event that began before one of them MUST NOT start it. A later reset MUST replace it.
- **FR-006**: A new reading MUST cancel the animation when it has another share for a window that empties, also a
  slightly higher one, or a reset time that is one minute or more away, or when it does not have that window any more.
  A reading with the same limits MUST NOT, because Claude Code sends one after each answer.
- **FR-007**: The first reading of a session, which has no limits in the view before it, MUST NOT start it. A run with
  no person at the prompt MUST NOT start it either.
- **FR-008**: It MUST use the function for short animations from #18. The view MUST NOT get a new field. The animation
  MUST NOT add a request, or a read or a write of a file.
- **FR-009**: The docs MUST name the animation, its test and its timer.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The animation ends 1.2 seconds after the new reading at the latest.
- **SC-002**: After it, the mod makes no other redraw than before this change.
