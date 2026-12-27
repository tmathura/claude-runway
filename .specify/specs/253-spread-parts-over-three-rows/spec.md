# Feature Specification: Spread the parts of the band over three rows when the wisp is on

**Feature Branch**: `feature/253-spread-parts-over-three-rows`
**Created**: 2026-12-27
**Status**: Draft
**Input**: GitHub issue #253, "Spread the parts of the band over three rows when the wisp is on".

## Clarifications

### Session 2026-12-27 (the owner, in chat)

- The owner tried 0.19.0. When agents ran, the wisp went away, because the text filled the one row, also in a wide window.
- The owner proposed to use the other rows for the text, and agreed to the layout of FR-001. The wisp goes more to the
  right.
- The release is version 1.0.0.

### Session 2026-12-27 (planning)

- A small drawing beside the wisp that would cover a text is not drawn ([research.md](research.md) §3).
- A card of row 1 or 2 opens downward ([research.md](research.md) §4).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See the wisp while agents run (Priority: P1)

A person with the wisp on starts agents, and sees one small flame for each of them, three at most, beside the wisp.

**Why this priority**: it is the reason for the ticket. The state "agents run" is hard to see today.

**Independent Test**: draw the band with every part, with texts as long as those of a real session, and three agents, at a
width at which 0.19.0 has no room for the wisp.

**Acceptance Scenarios**:

1. **Given** the wisp is on, three agents run and no part is yellow or red, **When** the band draws at such a width,
   **Then** it has three rows, the wisp and three flames, and each text is whole.
2. **Given** the wisp is on and there is room, **When** the band draws in the calm state, **Then** the last column of the
   band holds a dot of the wisp.

### User Story 2 - Find a part at its place (Priority: P1)

A person finds each part in the same row each time.

**Why this priority**: three rows are only easier to read when a part does not jump between them.

**Independent Test**: draw the band with each part in each colour, and with parts that have no reading.

**Acceptance Scenarios**:

1. **Given** the wisp shows, **When** a part turns yellow or red, **Then** it goes to the front of its own row, and the
   other rows do not change.
2. **Given** the wisp shows and a part has no reading, **When** the band draws, **Then** the other parts are in their rows,
   and the band has three rows, also when one of them has no text.

### User Story 3 - The band without the wisp stays (Priority: P1)

A person with the wisp off, or with a small window, sees the band of 0.19.0.

**Why this priority**: nothing that a person knows may break.

**Independent Test**: the present tests of the band without the wisp pass with no change.

**Acceptance Scenarios**:

1. **Given** the option is off, **When** the band draws, **Then** it is the same as in 0.19.0.
2. **Given** the wisp is on, and there are fewer than three rows, or a row does not fit beside the wisp, **When** the band
   draws, **Then** it is the one row that the option off gives.

### Edge Cases

- Rows 1 and 2 fit, and only the flames of row 3 have no room, also at the moment when agents start: the wisp goes away
  as a whole, and the band is one row. When the agents end, the wisp comes back by FR-006.
- Agents run and a part is red: the wisp shows the red state and no flames. Row 3 keeps their room all the same, so that
  the wisp does not come and go with the colour.
- The first row is long and Claude works: a dot that would cover the text is not drawn. The wisp still looks up.
- A race with a yellow or red part in one row only: the wisp turns before that part, in all three rows.
- A race with no yellow or red part: the wisp goes to the left edge, over the text of all three rows, and all of it comes
  back. In a wide window it turns after 70 columns, as today, so it can turn before it is at a text.
- An extra text of a part (`~70% at reset`, `new task? /clear`) takes only room in its own row. It never keeps the wisp
  away.
- No part has a reading, a survey shows, or the band is collapsed: no wisp, as today.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: While the wisp shows, each part MUST be in its fixed row: the 5-hour limit and the 7-day limit in row 1, the
  context and the cache in row 2, the cost and the agents in row 3. Each row starts at the left edge.
- **FR-002**: Inside a row, the order MUST be red, then yellow, then the rest, and then the order of FR-001. A part keeps
  its texts and its looks.
- **FR-003**: A part with no reading MUST leave no gap. The band MUST have three rows while the wisp shows.
- **FR-004**: The drawing of the wisp MUST end in the last column of the band. Its place stays 10 columns wide: 3 empty,
  and the 7 of the drawing.
- **FR-005**: The wisp MUST show only when it is on, the band is not collapsed, Claude Code gives the
  band three rows or more (`maxRows`), and each of the three rows fits beside its place. While agents run, row 3 MUST also have room for one flame for each agent, three at
  most, with one empty column before the first flame.
- **FR-006**: A wisp that does not show MUST come only when each row has 4 free columns more than FR-005 needs, as today.
- **FR-007**: In every other case the band MUST be the one row that the option off gives.
- **FR-008**: Only the race MAY cover text. In every other scene, a small drawing beside the wisp that would cover a text
  MUST NOT be drawn at all.
- **FR-009**: The race MUST turn before the last yellow or red part of each row, so that it covers none of them. All text
  MUST be back after it.
- **FR-010**: The card with the details of a part MUST still belong to its part, on each row, and MUST NOT cover the wisp.
  With the wisp, a card of rows 1 and 2 opens downward and a card of row 3 opens upward, so that each one is on the rows of
  the band. A full-screen terminal then shows two lines of a card in rows 1 and 3, and one line in row 2. When the lines of
  the `cache` card do not fit in one line, it shows the first one: the time at which the cache goes cold.
  During a race no part has a card, as today.
- **FR-011**: With `Less motion` on, the wisp MUST only change its look, as today.
- **FR-012**: The constitution MUST allow the new layout, and a decision record MUST give the reason. The docs and the
  pictures MUST show it.
- **FR-013**: The place of a card MUST be inside the columns beside the wisp's place, at each width, also for the second part
  of a row.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: No present test of the band without the wisp changes. One test runs at each width with the option off and
  on: its text changes for the wisp, and what it expects with the option off stays the same (added on 2026-12-27).
- **SC-002**: With the texts below, the wisp and its three flames stay down to 78 columns, and come at 82. In 0.19.0
  the same texts need 153 columns to stay and 157 to come.

  ```text
  5h ▰▰▰▱▱▱▱▱ 37% 2h29m │ 7d ▰▰▱▱▱▱▱▱ 30% 3d11h
  ctx 480k 48% ▁▃▅█ +20k │ cache 59m
  ≈ $42.08 (+$1.58 · +1.5% 5h) │ 3 agents running · 12 total
  ```

- **SC-003**: At each width from 1 to 200 columns, one of these holds: the wisp shows, and the band has every part that has
  a reading; or the wisp does not show, and the band is the same as with the option off, also in the parts that it drops.
- **SC-004**: In no scene but the race does a drawing cover a text, and in no frame of the race does it cover a yellow or
  red part.
- **SC-005**: The PR names each surface on which nobody has seen the new layout.
