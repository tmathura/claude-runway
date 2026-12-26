# Feature Specification: Give the calm band more colour

**Feature Branch**: `feature/21-colour-calm-band`
**Created**: 2026-12-26
**Status**: Implemented
**Input**: GitHub issue #21, "Give the calm band more colour".

## Clarifications

### Session 2026-12-26 (planning)

- The colour of a chart bar comes from the share of the window that the bar stands for, by the shares that turn the
  `ctx` part yellow and red. It does not come from the drawn height ([research.md](research.md) §1).
- While a limit part is calm, each filled cell has the success colour, also a cell ahead of the clock
  ([research.md](research.md) §2).
- A run that is yellow or red today stays one run in that colour, with its label inside. So a label has the accent
  colour only where the text next to it does not warn ([research.md](research.md) §3).
- The colour names come from the type `ThemeKey` of Claude Code. The issue names `ThemeColorName`, but a drawn text
  does not take those names ([research.md](research.md) §4).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find each part at a glance (Priority: P1)

A person looks at a calm band. The label of each part stands out, a healthy limit is green, and the cost has a colour
of its own.

**Why this priority**: it is what the issue asks for.

**Independent Test**: draw a full calm band and read the colour of each run.

**Acceptance Scenarios**:

1. **Given** a calm band with all parts, **When** it draws, **Then** the labels `5h`, `7d`, `ctx` and `cache` have the
   accent colour, the filled cells of both bars have the success colour, and the cost has the second colour.
2. **Given** the same band, **When** it draws, **Then** the separators and the secondary figures are dim, and no run has
   the warning or the error colour.
3. **Given** a context chart whose last bars stand for 75% and 90% of the window or more, **When** it draws, **Then**
   these bars have the warning and the error colour, and each lower bar has the success colour.

---

### User Story 2 - A warning stands out as today (Priority: P1)

**Independent Test**: draw each part in its warning and its alert state, and compare the yellow and red runs with
0.3.0.

**Acceptance Scenarios**:

1. **Given** a part that warns, **When** it draws, **Then** the same characters are yellow or red as in 0.3.0. The
   chart is the one exception.
2. **Given** any band, **When** it draws, **Then** its text and its width are the same as in 0.3.0.

### Edge Cases

- A calm limit that is ahead of the clock before its forecast starts: the filled cells are green. Today some of them are
  yellow although the part does not warn.
- A context that warns only because few prompts are left: the bars keep the colour of their own share.
- A chart after a change to a model with a smaller window: each bar is measured against the window of now, so an old
  bar can be over 100% and is red.
- The share that Claude Code reports can differ a little from the tokens divided by the window. The part uses the
  first one and a bar the second one, so near a limit their colours can differ.
- `cache compacted`: the label has the accent colour, the rest is dim.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The labels `5h`, `7d`, `ctx` and `cache` MUST have the accent colour, except where the label is part of a
  run that warns today.
- **FR-002**: While a limit part is calm, the filled cells of its bar MUST have the success colour. When it warns, its
  bar MUST look as today.
- **FR-003**: Each bar of the context chart MUST have the success, the warning or the error colour, by its share of the
  window and the shares that turn the `ctx` part yellow and red.
- **FR-004**: The cost MUST have one second colour that is not the accent, the success, the warning or the error colour.
  What the last prompt added stays dim.
- **FR-005**: The warning and the error colour MUST NOT be on any other run than in 0.3.0, except the bars of FR-003.
- **FR-006**: The text and the width of the band MUST NOT change.
- **FR-007**: The files under `hooks/lib/` MUST give a style and no colour name. `runway.ts` gives the colour, as a
  theme name of Claude Code.
- **FR-008**: The docs MUST list each colour and what it means.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a full calm band, the four labels, the bars, the chart and the cost have a colour on each surface.
  In 0.3.0, only some empty cells have one.
- **SC-002**: Each test of the text of the band passes with no change of its expected text.
