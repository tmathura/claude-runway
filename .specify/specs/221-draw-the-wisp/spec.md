# Feature Specification: Set the drawing standard and draw the wisp

**Feature Branch**: `feature/221-draw-the-wisp`
**Created**: 2026-12-27
**Status**: Draft
**Input**: GitHub issue #221, "Set the drawing standard and draw the wisp".

## Clarifications

### Session 2026-12-26 (the owner, in the issue)

- The size, the shape, the eyes and the colours come from the trial that the owner approved. The merge does not wait for
  a new approval of the picture.

### Session 2026-12-27 (planning)

- The drawing in the issue breaks the rule of two colours in two cells. One dot on each side changes from the light part
  to the body, as the trial showed it ([research.md](research.md) §1).
- The band does not change. This is a patch release, because a file of the mod is new and users see nothing new.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Look at the drawings (Priority: P1)

The owner opens one picture in the repo and sees every pose of the wisp, on a light and on a dark background.

**Why this priority**: a drawing that nobody can look at cannot be judged. The next tickets use these drawings.

**Independent Test**: open `docs/wisp.svg`.

**Acceptance Scenarios**:

1. **Given** the repo, **When** the owner opens the picture, **Then** every drawing of FR-002 is there, with its name,
   on both backgrounds.
2. **Given** a drawing is changed in the code and the picture is not made again, **When** the tests run, **Then** they
   fail.

### User Story 2 - Draw a new pose by the standard (Priority: P2)

A person who adds a pose reads one page and knows the size, the characters, the colours and the rules. A test finds a
drawing that breaks them.

**Why this priority**: #223 and #224 add drawings.

**Independent Test**: give the check a wrong drawing.

**Acceptance Scenarios**:

1. **Given** a drawing with a cell that needs three colours, or two colours and an empty dot, **When** the test runs,
   **Then** it names the cell.
2. **Given** a drawing of the mod with another size than its own, rows of different length, or a dot of an unknown kind,
   **When** the test runs, **Then** it fails.

### Edge Cases

- An empty cell is a space with no colour.
- A cell with one colour and empty dots has no background, so the terminal's own background shows.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: One page in `docs/` MUST hold the drawing standard: the size, the characters, the colours, the eyes, the
  tip, the rule of two colours in a cell, and that the wisp moves by whole columns. The measures and the colours are in
  [research.md](research.md) §2 and §4. Another doc MUST link to the page.
- **FR-002**: The mod MUST have these drawings: calm, with the tip in the middle, to the left and to the right; eyes
  closed; eyes wide; yellow; red; costly prompt; asleep; the ember; and the small flame.
- **FR-003**: The poses calm, eyes closed, eyes wide, yellow, red, costly prompt and asleep MUST each have another
  shape, also without the colours: when the body and the light part have the same colour and only the eyes are dark.
- **FR-004**: A pure function MUST change the dots of a drawing into text with colours. It MUST refuse a drawing that it
  cannot show without losing a dot, and name what is wrong: a cell with too many colours, rows of different length, an
  odd number of dots in a row or of rows, or a dot of an unknown kind. The size of each drawing is checked by a test,
  for each drawing that the mod has.
- **FR-005**: One SVG file in `docs/` MUST show every drawing on a light and on a dark background. It MUST be made from
  the same dots as the text.
- **FR-006**: The band MUST NOT change.
- **FR-007**: Both `NOTICE` files MUST say that an AI tool made the drawings, and that the shape and the colours of the
  wisp come from a trial that the owner approved, and credit claude-deck for the idea of a character that acts out the
  session.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A test checks every drawing, and shows that the check finds a wrong one. The drawing of the issue is one
  of the wrong ones.
- **SC-002**: The picture in the repo is the same as the one made from the drawings, and a test checks this.
