# Feature Specification: Give the red wisp a tall flame

**Feature Branch**: `bugfix/257-give-red-wisp-tall-flame`
**Created**: 2026-12-28
**Status**: Draft
**Input**: GitHub issue #257, "Give the red wisp a tall flame".

## Clarifications

### Session 2026-12-28 (the owner, in chat)

- The owner saw the red wisp of 1.0.0 in a terminal and said that its top looks cut off.
- The owner agreed to the drawing of FR-001.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See a whole red wisp (Priority: P1)

A person with the wisp on has a red part in the band. The wisp turns red, and it looks whole.

**Why this priority**: it is the reason for the ticket.

**Independent Test**: draw the band with a red part and look at the top row of the wisp.

**Acceptance Scenarios**:

1. **Given** the wisp shows, **When** it is in the red state, **Then** it has a tall flame in the middle and a small one on
   each side.
2. **Given** the wisp shows, **When** it shakes because it came into the red state, **Then** each frame has the same
   drawing.
3. **Given** the wisp shows and may move, **When** its move for a reached limit plays, **Then** the first frames have the
   same drawing, and the wisp then shrinks as before.

When the wisp is in each state, and which move plays, does not change. The README of the mod has these rules.

### Edge Cases

- The sleeping wisp is flat too. It stays flat, because it sleeps. It also shows when a cold cache is the only red part.
- With less motion, a reached limit shows the ember at once, so the red drawing does not show there.
- The wisp shakes one column to the left. The new dots are inside the columns that the old drawing used, so they cover no
  text.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The two top rows of the red drawing MUST be these. The four rows below stay the same.

  ```text
  ......AA......
  ...A.AAAA.A...
  ```

- **FR-002**: The colours, the eyes, the size, the place and the moves of the red wisp MUST stay the same.
- **FR-003**: Every other drawing MUST stay the same.
- **FR-004**: Without colour, the red wisp MUST NOT look the same as another drawing of the wisp.
- **FR-005**: The pictures and `docs/wisp.md` MUST show and describe the new drawing.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The top row of dots of the red wisp has a dot, as in every other drawing of that size but the sleeping one.
- **SC-002**: In the pictures, only the parts that show the red drawing change.
