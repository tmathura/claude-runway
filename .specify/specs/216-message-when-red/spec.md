# Feature Specification: Show a short message when a limit is about to run out

**Feature Branch**: `feature/216-message-when-red`
**Created**: 2026-12-27
**Status**: Draft
**Input**: GitHub issue #216, "Show a short message when a limit is about to run out".

## Clarifications

### Session 2026-12-26 (the owner, in the issue)

- The mod shows a message for red only, for 8 seconds, with an option in `/config` that is on by default.
- Two messages at the same time: only the most urgent one shows.

### Session 2026-12-27 (planning)

- Most urgent: a limit that is reached, then the limit that ends first, then the context ([research.md](research.md)
  §3).
- A message that gave way to a more urgent one does not come later. The band shows its part in red
  ([research.md](research.md) §3).
- A limit with no reset time that is a date gives no message, because its window has no name to remember
  ([research.md](research.md) §2).
- This is a minor release, because the mod shows something new and has its first option.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Hear about a limit that runs out (Priority: P1)

A person who does not look at the band gets one short message when the `5h` or `7d` part turns red.

**Why this priority**: it is the main case of the issue.

**Independent Test**: give a reading that turns the `5h` part red, and look at the messages.

**Acceptance Scenarios**:

1. **Given** a `5h` part that is not red, **When** a reading turns it red, **Then** one message shows for 8 seconds,
   such as `5-hour limit: 92% used, ends in 12m`.
2. **Given** a limit at 100%, **When** its message shows, **Then** it says `5-hour limit reached, resets in 1h20m`.
3. **Given** a window that had its message, **When** more readings come, or the part turns yellow and red again,
   **Then** there is no second message.
4. **Given** a window that had its message in one session, **When** the part is red in a second session, also at its
   start from the saved reading, **Then** the second session shows no message.
5. **Given** a window that had its message, **When** a new window starts and its part turns red, **Then** one message
   shows.

### User Story 2 - Hear about a full context (Priority: P2)

A person gets one short message when the `ctx` part turns red.

**Independent Test**: give a context of 92%, then a compaction, then a context of 92% again.

**Acceptance Scenarios**:

1. **Given** a `ctx` part that is not red, **When** it turns red, **Then** one message shows, such as `Context: 92%
   full` or `Context: 78% full, about 2 prompts left`.
2. **Given** a context that had its message, **When** it stays red or turns red again, **Then** there is no second
   message.
3. **Given** a context that had its message, **When** a compaction or `/clear` is done and an answer after it turns the
   part red, **Then** one message shows again.

### User Story 3 - Turn the messages off (Priority: P2)

A person who does not want the messages turns them off in `/config`.

**Independent Test**: turn the option off, and give a reading that turns a part red.

**Acceptance Scenarios**:

1. **Given** the option is off, **When** a part turns red, **Then** there is no message, nothing about messages is
   saved, and the band is the same as with the option on.

### Edge Cases

- A limit turns red with no new reading, because its forecast starts: the message comes at the next tick (FR-006).
- Two parts turn red at the same time: one message, for the most urgent one. The other gets none in that window.
- A part that has no room in the band is red: the message still comes.
- A run with no person at the prompt (`claude -p`): no message.
- The message or the store fails: the hook goes on, and the limits are saved. When the store fails, a limit gives no
  message, so that it cannot come again and again. A red context still gives its message. A message that fails is not
  tried again: the band shows the part in red.
- `/clear`, a resume, a new start or a compaction comes while the mod looks: the message of the old context does not
  show, and the new one can still have its message.
- Two sessions look at the same instant: a message can come once more, at that look or at a later one
  ([research.md](research.md) §2).
- Two accounts with the same window and reset times less than one minute apart: only one of them gives the message.
- A change of the option loads the mod again. A context that is still red can then give its message once more.
- Right after a compaction, the old count is still red until the next answer: no message.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The mod MUST show a message when the `5h`, `7d` or `ctx` part is red by the rules that colour the band. It
  MUST have no second set of limits.
- **FR-002**: A limit window MUST give one message at most, across all sessions on the computer, but for one message
  more when two sessions look at the same instant (Edge Cases). Two reset times that are less than one minute apart are
  the same window, as in the rest of the mod.
- **FR-003**: The context MUST give one message at most until a compaction that was applied, `/clear`, a resume or a new
  start of the mod.
- **FR-004**: At one look, the mod MUST show one message at most, for the most urgent red part that had none: a reached
  limit first, then the limit that ends first, then the context. Of two reached limits, the one that resets last is the
  most urgent. All red parts of that look count as told.
- **FR-005**: The message MUST stay for 8 seconds, have no sound, and say only what the band can show. The message of
  the context gives its share. It adds the prompts that are left when they are 3 or fewer: `about 2 prompts left`,
  `about 1 prompt left` or `no room for one more prompt`.
- **FR-006**: The mod MUST look at the start of a session, after each reading, after each answer of the main thread and
  at each tick of 30 seconds, and only with a person at the prompt. A look that comes while another one uses the store
  is left to the next tick. A look that still runs after the time of one tick waits for a store that does not answer.
  Until it ends, each new look treats the store as failed: only the context can give its message. The old look shows
  nothing any more, and starts no write.
- **FR-007**: The mod MUST have one option in `/config`, on by default. When it is off, the mod MUST show no message and
  save nothing for it.
- **FR-008**: The local storage MUST hold only the window name and the reset time of each told window (Key Entities).
  An entry MUST go at the first write that comes one minute or more after its reset time, because until then a reading
  can name the same window with a later reset time (FR-002).
- **FR-009**: An error in this feature MUST NOT stop the hook, the band or the saved limits.
- **FR-010**: A decision record MUST name record 0016 and say why this case is different. The docs MUST describe the
  message, the option, how to turn it off and what is saved. Both `NOTICE` files MUST credit claude-deck for the idea.

### Key Entities

- **Told window**: a window that had its message, or whose message gave way to a more urgent one (FR-004): its name and
  its reset time.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In the tests, ten readings of one red window in two sessions give one message in total.
- **SC-002**: With the option off, the row is the same at each step of the same session as with the option on.
- **SC-003**: In a test where the message fails, and in one where the store fails, the hook passes its event on.
