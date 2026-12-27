# Feature Specification: Show the wisp at the right edge of the band

**Feature Branch**: `feature/222-wisp-at-right-edge`
**Created**: 2026-12-27
**Status**: Draft
**Input**: GitHub issue #222, "Show the wisp at the right edge of the band".

## Clarifications

### Session 2026-12-26 (the owner, in the issue)

- The wisp is off by default. When it is on, the band has 3 rows, with the text in the middle row and the wisp in a
  fixed place of 10 columns at the right edge. This ticket draws the still, calm pose only.

### Session 2026-12-27 (planning)

- The wisp comes only when there are 4 free columns more than it needs, and it stays until the parts do not fit any more
  ([research.md](research.md) §2).
- With the wisp, the card with the details of a part has one line when that fits ([research.md](research.md) §3).
- This is a minor release, because the mod gets an option.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See the wisp (Priority: P1)

A person who picks `water` for the wisp in `/config` sees it at the right edge of the band.

**Why this priority**: the owner wants a small character that shows at a glance what the session does (decision record
[0021](../../../docs/decisions/0021-a-wisp-in-the-band.md)), and this is its first step. It needs an option, because
three rows and a drawing are not for everybody.

**Independent Test**: draw the band with the option on, 3 rows and a wide row, and read the tree.

**Acceptance Scenarios**:

1. **Given** the option is `water` and there is room, **When** the band draws, **Then** it has 3 rows, the text of the
   middle row starts at the left and has every part with the same texts and looks as without the wisp, and the calm wisp
   is at the right edge. Only an extra text of a part can be missing, when it has no room beside the wisp.
2. **Given** the option is `off`, is not set or has another value, **When** the band draws, **Then** the tree of the
   band is the same as before this feature.

### User Story 2 - The band goes first (Priority: P1)

A person with a small window loses the wisp, and never a part of the band.

**Why this priority**: the constitution asks for it ("The wisp").

**Independent Test**: draw the band with fewer rows or columns, and compare it with the band without the wisp.

**Acceptance Scenarios**:

1. **Given** fewer than 3 rows, or not enough columns for every part and the wisp, **When** the band draws, **Then** it
   is the same one row as with the option off.
2. **Given** the band is collapsed, **When** it draws, **Then** there is no wisp.
3. **Given** the code of the wisp fails, **When** the band draws, **Then** it is the same one row as with the option
   off.

### Edge Cases

- The parts fit exactly beside the wisp: a wisp that shows stays, and one that does not show stays away.
- A figure gets one character longer and shorter again and again: the band changes its height once at most.
- The extra texts of the parts take only room that is left beside the wisp. They never keep the wisp away.
- The number of rows or columns is not known: no wisp.
- No part has a reading: there is no band, and no wisp.
- A survey: as today, there is no band. A run with no person at the prompt has no surface, so nothing asks the mod for a
  band.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The mod MUST have one option `wisp` in `/config`, with the choices `off` and `water`. `off` is the
  default, and any other value counts as `off`.
- **FR-002**: With the wisp shown, the band MUST have 3 rows: the text in the middle row from the left edge, and the
  calm pose in the last 10 columns: 2 empty, the 7 of the drawing, and 1 empty at the edge.
- **FR-003**: The wisp MUST show only when the band is not collapsed, there are 3 rows or more, and every part that has
  a reading fits beside the 10 columns. In every other case the band MUST be the same as with the option off.
- **FR-004**: A wisp that does not show MUST come only when there are at least 4 more free columns than FR-003 needs. A
  wisp that shows MUST stay as long as FR-003 holds. Each surface has its own memory of this.
- **FR-005**: A pure function MUST build the text and the wisp as one grid of cells. A dot of the wisp MUST win over the
  text in its cell.
- **FR-006**: An error in the code of the wisp MUST give the band of the option off.
- **FR-007**: The band with the wisp MUST use only `Box` and `Text`, with letters of one width where the surface has
  them. Letters of the text that are wider than their cells MUST NOT move the drawing while they fit in the free columns
  next to the text ([research.md](research.md) §5).
- **FR-008**: Every detail of a part that shows without the wisp MUST still show with it, and a card MUST NOT cover the
  wisp. A full-screen terminal shows no card without the wisp. With it, the card shows there too, but only the row just
  above the text: all details when they fit in it, otherwise the last words ([research.md](research.md) §3).
- **FR-009**: The docs MUST describe the option and where the details of a part show with the wisp, and step 3 of the
  release run MUST say how the band looks with the wisp off and on.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With the option off, no present test changes.
- **SC-002**: At each width from 1 to 200 columns, the band with the option on has every part that it has with the
  option off, and while the wisp shows, no part that has a reading is missing.
- **SC-003**: The hooks tests cover the option, the width, the height, a collapsed band and a failure, on the terminal,
  the desktop app and VS Code.
- **SC-004**: The PR names each surface on which nobody has seen the wisp.
