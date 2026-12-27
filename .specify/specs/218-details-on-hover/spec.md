# Feature Specification: Show the details of a part when the pointer is on it

**Feature Branch**: `feature/218-details-on-hover`
**Created**: 2026-12-27
**Status**: Draft
**Input**: GitHub issue #218, "Show the details of a part when the pointer is on it".

## Clarifications

### Session 2026-12-27 (planning)

- The card shows in the desktop app only. The terminal cuts off what is above the rows of the band, and VS Code ignores
  the hover ([research.md](research.md) §1). There the band is the same as today, as the issue asks for such a surface.
- A card is above its part and covers nothing of the row ([research.md](research.md) §2).
- This is a minor release, because the band shows something new.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See the figures behind a part (Priority: P1)

A person in the desktop app puts the pointer on a part and sees its details in a small card above it.

**Why this priority**: it is what the issue asks for.

**Independent Test**: draw the band, and read the hidden card of each part in the tree.

**Acceptance Scenarios**:

1. **Given** a `5h` or `7d` part with a reset time, **When** the pointer is on it, **Then** the card says when the limit
   resets, as a clock time of the computer, with the day when that is not today.
2. **Given** such a part with a forecast, **When** the pointer is on it, **Then** the card says in words what the
   forecast is: the limit ends before its reset, with the clock time of the end, or (for `7d` only, as in
   the row) how much is used at the reset.
3. **Given** a warm cache and no running turn, **When** the pointer is on the part, **Then** the card says at what clock
   time the cache goes cold, and how much of the last turn with token counts came from the cache.
4. **Given** a cost part with brackets, **When** the pointer is on it, **Then** the card says what each figure in the
   brackets means. On an account with limits it says that the amount is what the API would charge.
5. **Given** the pointer is not on a part, or a surface that shows no card, **When** the band draws, **Then** the row is
   the same as today.

### Edge Cases

- A detail with no reading has no line. A part with no line has no card.
- A cache that is cold, or a turn that runs: no time at which it goes cold. The share of the last turn stays.
- A changed model (whether a turn runs or not) or a compacted conversation: no card for the cache, because the last turn
  says nothing about it.
- A limit that is reached: only the line of the reset.
- The pointer on the open card counts as on its part, so the card stays open.
- A part that the row dropped has no card: there is nothing to put the pointer on.
- The `ctx` and agents parts have no card. The issue names no detail for them.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The `5h`, `7d`, `cache` and cost parts MUST each have a card with the details of the scenarios above, all
  from figures that the view has already.
- **FR-002**: The card MUST be hidden until the pointer is on its part. The surface shows it with no call to the mod.
- **FR-003**: The card MUST NOT change the row: not its texts, its colours, its width, the order of its parts or which
  parts it drops. The card MUST be above the row, so that it covers no part. It has a background and one line for each
  detail, and stays inside the columns of the band, counted in characters. In the desktop app that place is near, not
  exact ([research.md](research.md) §2). A detail that is longer than the band wraps.
- **FR-004**: The mod MUST draw one tree on every surface. Where the card cannot show, the band MUST be the same as
  today.
- **FR-005**: The text of a card MUST come from the pure functions. A detail with no reading MUST have no line, and a
  part with no line MUST have no card.
- **FR-006**: A card MUST NOT hold a warning or a cost that the row does not show.
- **FR-007**: The docs MUST say what a card shows and on which surface, and both `NOTICE` files MUST credit the idea.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For each state in the tests, the texts and the looks of the row without the cards are the same as before.
- **SC-002**: The PR has the table of what the hover does in the terminal, the desktop app and VS Code, and says which
  surface was tried and which was not. The tests prove the tree that the mod gives. No test here can prove how the
  desktop app draws it, so the PR and the mod's README say that nobody has seen the card there.
