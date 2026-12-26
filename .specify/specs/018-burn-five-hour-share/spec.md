# Feature Specification: Burn the 5-hour share into its new value after a prompt

**Feature Branch**: `feature/18-burn-five-hour-share`
**Created**: 2026-12-26
**Status**: Implemented
**Input**: GitHub issue #18, "Burn the 5-hour share into its new value after a prompt".

## Clarifications

### Session 2026-12-26 (planning)

- The old value is the share at the end of the prompt before, the same figure that the rise is counted from
  ([research.md](research.md) §1).
- The rise is compared with the two limits after it is rounded to a tenth of a point, as the cost part shows it
  ([research.md](research.md) §2).
- A figure of the limits that comes during the animation and is not the new value shows at once
  ([research.md](research.md) §3).
- The two frames of the ember are the new value with a glowing last digit, and then the new value in yellow
  ([research.md](research.md) §4).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See a costly prompt (Priority: P1)

A person sends a prompt that takes 3 points or more of the 5-hour limit. When the answer ends, the share burns from its
old value into the new one, and is then still again.

**Why this priority**: it is what the issue asks for.

**Independent Test**: end a turn that raises the share from 38% to 41%, and move the clock in steps of 150 ms.

**Acceptance Scenarios**:

1. **Given** a share of 38%, **When** a prompt of the main thread raises it to 41%, **Then** the share shows `38%`,
   `3▓%`, `▒▓▒`, `░▒░`, `41%` in bold and `41%` as in a still band, 150 ms apart.
2. **Given** a share of 9%, **When** it rises to 12%, **Then** each frame has 3 characters, and the first one is ` 9%`.
3. **Given** a share of 97%, **When** it rises to 100%, **Then** each frame has 4 characters, and the rest of the part
   shows `reached` from the first frame on.
4. **Given** a share of 38% and a report of 41% while the answer runs, **When** the answer ends, **Then** the band
   goes from `41%` back to `38%` and shows the same 6 frames.

---

### User Story 2 - A cheap prompt is quiet (Priority: P1)

**Independent Test**: end turns with rises of 0.9, 1, 2.9 and 3 points.

**Acceptance Scenarios**:

1. **Given** a rise of 1 point or more and under 3 points, **When** the answer ends, **Then** the share shows the 2
   frames of the ember and then the new value: for 41%, `4▒%` and `41%` in yellow.
2. **Given** a rise under 1 point, a fall, a reset, or an account with no 5-hour limit, **When** the answer ends,
   **Then** there is no animation and no fast timer.

---

### User Story 3 - Nothing is left over (Priority: P1)

**Independent Test**: end the animation in each way that is named here, and look for a redraw after it.

**Acceptance Scenarios**:

1. **Given** an animation, **When** its last frame has passed, **Then** the only timer is the one of 30 seconds.
2. **Given** an animation, **When** a new answer of the main thread ends, **Then** the old animation ends, the band
   shows the newest value, and the new rise decides about a new animation.
3. **Given** an animation, **When** `/clear`, a resume, a new start of the session or its end comes, **Then** the
   animation ends at once and the band shows the newest value.
4. **Given** no answer of the main thread, or no person at the prompt, **When** the share rises, **Then** there is no
   animation. So a turn of a subagent, and a share that this session takes from another session between two answers,
   start none.

### Edge Cases

- Claude Code often reports the new share before the answer ends. The band then shows the new value first, and the old
  value comes back for the first two frames. This is accepted: a burn from the new value would not show the rise.
- A rise that does not change the shown number, such as 98.6% to 99.9%, still shows its animation: the rise decides, and
  not the shown number.
- The rise also holds what other sessions used since the prompt before, as `+1.5% 5h` does. A cheap prompt can then show
  a burn, from the older value.
- A row that is too narrow for the `5h` part shows no animation. The timer still runs to its end, in under 1 second.
- The mod cannot read the setting for less motion of a person in this band ([research.md](research.md) §5).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: When an answer of the main thread ends and the rise of the 5-hour share since the prompt before is 3
  points or more, the share MUST show the full burn. For 1 point or more and under 3 points it MUST show the ember.
  Below 1 point it MUST show no animation.
- **FR-002**: The full burn has 6 frames: the old value; the old value with `▓` in place of its last digit; `▒` and
  `▓` in turn over all characters; `░` and `▒` in turn over all characters; the new value in bold; the new value as in
  a still band. The ember has 2 frames: the new value with `▒` in place of its last digit; the new value in the yellow
  of the fire. A character with no colour of the fire has the style of the still share. While the part warns, the new
  value in bold keeps the colour of the warning and is not bold.
- **FR-003**: The frames MUST be 150 ms apart, and the first one MUST show with the new reading.
- **FR-004**: Each frame MUST have as many characters as the wider of the two values. A narrower old value gets spaces
  in front. All other text of the band MUST be the one of a still band.
- **FR-005**: The fire has three colours: red `#e5341d` for `▓` in the second frame, orange `#d75f00` for the third
  frame and for the first frame of the ember, yellow `#a87b00` for the fourth frame and the second one of the ember.
  No other run has one of them.
- **FR-006**: The fast timer MUST run only during an animation. A later answer of the main thread, `/clear`, a resume,
  a new start and the end of the session MUST cancel it.
- **FR-007**: While the shown 5-hour share is not the new value of the animation, the band MUST show it as in a still
  band.
- **FR-008**: The view MUST NOT get a new field. The mod MUST NOT make a request, or read or write a file.
- **FR-009**: One function in `runway.ts` runs any short animation: a number of frames, 150 ms apart, a redraw on each,
  and its own end. It is made for #19 and #20 too.
- **FR-010**: The docs MUST name the animation, its two limits, the colours and the timer.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The full burn ends in under 1 second.
- **SC-002**: After an animation, the mod makes no other redraw than before this change.
