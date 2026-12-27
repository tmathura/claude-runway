# Feature Specification: Let the wisp act out the state of the session

**Feature Branch**: `feature/223-wisp-acts-out-session`
**Created**: 2026-12-27
**Status**: Draft
**Input**: GitHub issue #223, "Let the wisp act out the state of the session".

## Clarifications

### Session 2026-12-26 (the owner, in the issue)

- The table of the states, their order, the two events and the times come from the issue. The owner saw each state in a
  trial.

### Session 2026-12-27 (the owner, in chat)

- The mod does not read the settings of Claude Code. Less motion is the mod's own option `Less motion` (#219).

### Session 2026-12-27 (planning)

- The wisp shows its state without a move when it comes into the band, and after `/clear` and a resume
  ([research.md](research.md) §3).
- The race goes 70 columns at most to the left ([research.md](research.md) §4).
- While the race runs, the parts have no card with details ([research.md](research.md) §4).
- This is a minor release, because the wisp shows something new.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See the state in the wisp (Priority: P1)

A person with the wisp on sees the state of the session without reading a figure.

**Why this priority**: a wisp that only stands there is decoration.

**Independent Test**: draw the band in each state, and read the still pose.

**Acceptance Scenarios**: the wisp shows the first state of this list that holds.

| | State | When | Move at its start | Still pose |
| --- | --- | --- | --- | --- |
| 1 | `reached` | The `5h` or the `7d` part says `reached` | The red wisp shrinks to an ember | A small ember, until the reset |
| 2 | `asleep` | The `cache` part says `cache cold`, and no other part is red | The eyes close, and a `z` goes up | Grey, eyes closed, with a `z` |
| 3 | `red` | A part is red | Shakes one column to the side and back, some times | Red, wide eyes |
| 4 | `yellow` | A part is yellow | The drop falls | Yellow, wide eyes, a drop of sweat |
| 5 | `agents` | Agents run | The small flames come out one after the other | Calm, with a small flame for each agent, three at most |
| 6 | `works` | A turn runs | The dots come one after the other | Looks up to the left, toward the text, with three small dots |
| 7 | `calm` | Nothing of this | The tip goes to each side, and the eyes close once | Calm |

A part with no reading counts for no state: the other parts still do.

Each state also shows as text in the band, with one exception: a turn runs, and the band has no `cache warm`, because
there is no cache reading yet or the part says `compacted`. The wisp shows `works` there too. Claude Code itself says in
words just above the band that it works, and a calm wisp would be a wrong sign ([research.md](research.md) §2).

### User Story 2 - See that something happened (Priority: P1)

A person sees a short move when a state starts, when a prompt was costly and when a limit starts again.

**Why this priority**: the move is what the eye catches.

**Independent Test**: bring each state and each event, let the clock run, and read each frame.

**Acceptance Scenarios**:

1. **Given** the wisp shows, **When** another state starts, **Then** it moves for 2 seconds at most and then holds the
   still pose.
2. **Given** the wisp shows, **When** the band plays the burn of a prompt, as today from a shown rise of 1 point of the
   5-hour limit, **Then** it turns orange with wide eyes and sparks fly out, for 2 seconds at most. Then it holds the
   still pose of the state.
3. **Given** the wisp shows, **When** a limit window starts again and its bar empties, **Then** the wisp races along the
   band and back, with a trail of colours, for 4 seconds at most. Then it is in its place, and the text is whole.
4. **Given** both events come at once, **When** the band draws, **Then** the race plays and the costly prompt does not.
5. **Given** `Less motion` is on, **When** any of these happens, **Then** the still pose of the state shows at once.

### Edge Cases

- A new event while the wisp moves: the old move ends and the new one starts. One exception (2026-12-27, code review): a
  costly prompt does not end a race, because the limits of an answer can come just before the end of its turn. A new
  state while an event plays: the event goes on, and then the still pose of the new state shows. A new state while
  another state starts: the new one plays.
- More or fewer agents, but still one or more: the number of small flames changes with no move.
- The wisp has no room, or a survey is open: nothing plays, and no timer runs for the wisp. An event of that time does
  not play later.
- A yellow or red part in the row: the race turns before it. With no room for a race, the wisp stays in its place and
  only the trail is missing.
- `/clear`, a resume or the end of the session while the wisp moves: the move ends at once.
- Two surfaces draw the same session: each has its own state and its own move for the start of it. So a surface that
  draws later neither starts the move of the other one again nor ends it. The two events play on all surfaces at the
  same time.
- One surface shows the wisp, and the other one has a survey or no room when an event starts, or gets it while the event
  plays: the event goes on where the wisp shows, and the other one does not join it later.
- A draw that started before `/clear` or a resume, or while it runs, and ends after it: it starts no move, and the new
  conversation keeps its own state.
- No part has a reading at all: there is no band and no wisp, as today.
- The pulse of the end time runs at the same time as a move: each goes on by its own times.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: One pure function MUST give the state from the parts of the band, the view, `isWorking` and the time, in
  the order of the table. A missing reading MUST count for no state, so a view with no reading and no running turn gives
  `calm`.
- **FR-002**: The wisp MUST use only what the mod had in version 0.7.0: the parts of the band, the limits, the number of
  agents and `isWorking`.
- **FR-003**: Each state MUST have the still pose and the move of the table. The move MUST take 2 seconds at most.
- **FR-004**: The two events MUST each play once: the costly prompt for 2 seconds at most, the race for 4 seconds at
  most. The race wins when both come at once.
- **FR-005**: Only the race MAY cover text. It MUST start at the right edge, so that it goes over the last parts first,
  and MUST NOT cover a yellow or a red part, by the colour that sorts the parts in the row. Every other pose and move
  MUST stay in the 10 columns of the wisp, or in the empty rows above and below the text.
- **FR-006**: No timer MUST run for the wisp while it is still, after `/clear`, a resume or the end of the session, and
  after the last surface that shows it drew without it. When a surface closes with no draw, the timer ends with its
  move.
- **FR-007**: With `Less motion` on, only the still poses MUST show.
- **FR-008**: The docs MUST have the table of the states, and a picture in `docs/` MUST show each state and each event.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Tests cover each state, each pair of states that can hold at the same time, and a view with no reading.
- **SC-002**: A test reads every frame of every move but the race, and finds no cell over the text. It also compares
  the scenes of each move with the table of the states. A test of the race
  finds no cell over a yellow or a red part in any frame, and the whole text after it.
- **SC-003**: Hooks tests on every surface show that each event and each start of a state plays once, within its time,
  and leaves no timer of the wisp.
- **SC-004**: With the option `wisp` off, the band is the same as before. One present test changes, and issue #223 names
  it: the test of the widths with the option `water` has a running agent, and expected the calm wisp there.
- **SC-005**: The PR names each state that nobody has seen in a real session.
