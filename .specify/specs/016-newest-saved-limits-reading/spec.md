# Feature Specification: Show the newest saved limits reading in every open session

**Feature Branch**: `feature/16-newest-saved-limits-reading`
**Created**: 2026-12-25
**Status**: Draft
**Input**: GitHub issue #16, "Show the newest saved limits reading in every open session".

## Clarifications

### Session 2026-11-15 (owner's decisions, from the issue)

- This ticket also covers #15: a turn that sent nothing to the model, and a measure that does not name
  `rateLimits` in `changed`, change neither the saved record nor its time.
- The time is `$.clock.now()` at the event that brought the reading, in milliseconds, next to `limits`.
- A tick reads no record when the session saved a reading of its own since the last tick.
- A record with no time counts as older than any reading that has one. At the start of a session it is
  shown as today, when the session has no limits of its own.
- The tick stays at 30 seconds. There is no new timer.
- The whole newer record replaces the limits of the session. Windows of two readings are never mixed.

### Session 2026-12-25 (planning)

- The folder of the first planning (2026-11-15) was never pushed and is not on this machine. This spec is
  written again from the issue, its decisions and its plan comparison.
- A saved time that is later than the clock of this session counts as no time. Without this rule, a record
  that was saved while the clock was wrong would stop every later save ([research.md](research.md) §6).

### Session 2026-12-26 (code review round 1)

- A session whose last answer said that its account has no limits takes no record (FR-011). Before, it took each later
  one ([research.md](research.md) §7).
- The time of a turn is read at its end, before every other call. A long answer can bring its limits earlier, so
  SC-002 now names its limits ([research.md](research.md) §8).
- A time of the shown limits that is later than now counts as no time (FR-012). Before, only the saved time had this
  rule ([research.md](research.md) §9).
- When the limits left the account, a record with a later time stays (FR-007). Before, the record was always deleted
  ([research.md](research.md) §10).

### Session 2026-12-26 (code review round 2)

- A measure that names `rateLimits` but has no usable list changes no limits, as a turn (FR-002). Before, it took the
  limits away, as version 0.1.2 does. With FR-011 the session would then also refuse each later record.

### Session 2026-12-26 (code review round 3)

- An event saves or deletes only what its own change of the view gives (FR-007, [research.md](research.md) §4). In
  round 2, a delete also looked at what a later event had put in the view. Each such look opened a new gap of a few
  milliseconds.

### Session 2026-12-26 (code review round 4)

- After an answer that said that the account has no limits, a measure that does not name `rateLimits` brings none back
  (FR-009). Before, it did, as version 0.1.2 does, and FR-011 then ended too early.
- An event does not save when a later event of the session brought limits since. Before, limits that had just left the
  account could be saved again ([research.md](research.md) §4).

### Session 2026-12-26 (code review round 5)

- The rule of round 4 for the save works now for two events that run side by side, and it counts only a later event
  ([research.md](research.md) §4). Before, it read the view again, which cannot see the other event.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See the newest limits in every open session (Priority: P1)

A person has two sessions open on one account. An answer in one of them brings a new share of the
5-hour limit. The other session shows the same share soon after, with no prompt of its own.

**Why this priority**: today the second band stays on an old share for as long as nobody types there,
so a person can trust a figure that is wrong.

**Independent Test**: a session shows `5h 39%`. Put a record with `41%` and a later time in the store of
the test, let one tick pass, and read `41%`.

**Acceptance Scenarios**:

1. **Given** a session that shows `5h 39%` from its own answer, **When** another session has saved `5h 41%`
   with a later time and one tick passes, **Then** the session shows `5h 41%`.
2. **Given** a session that shows its own reading, **When** the saved record has an earlier time and a tick
   passes, **Then** the band does not change.
3. **Given** a session that shows a record of another session, **When** its own next answer brings limits,
   **Then** it shows the limits of its own answer.
4. **Given** a session that saved its own reading since the last tick, **When** the tick comes, **Then** it
   does not read the store. The tick after that one reads it.

---

### User Story 2 - The saved record always is the newest answer (Priority: P1)

The record says when its limits were true. Only an event that brought limits writes it, and an older
reading never replaces a newer one.

**Why this priority**: user story 1 is only right when the record and its time are right.

**Independent Test**: save a record, end a turn with all token counts at zero, and see that the record and its time
are the same.

**Acceptance Scenarios**:

1. **Given** a saved record, **When** a turn ends that sent nothing to the model, **Then** the record and its
   time do not change.
2. **Given** a saved record, **When** a measure comes that does not name `rateLimits`, **Then** the record and
   its time do not change.
3. **Given** no saved record, **When** a turn with an answer, or a measure that names `rateLimits`, brings
   limits, **Then** they are saved with the time of that event.
4. **Given** a saved record with a later time, **When** an event with an earlier time brings limits, **Then**
   the record does not change.

---

### User Story 3 - A record of an earlier version (Priority: P2)

A person updates the mod. The record that version 0.1.2 saved has no time.

**Independent Test**: start a session with a record with no time in the store of the test.

**Acceptance Scenarios**:

1. **Given** a record with no time, **When** a session with no limits of its own starts, **Then** it shows them,
   as today.
2. **Given** a session with a reading that has a time, **When** the record in the store has no time and a tick
   passes, **Then** the band does not change.
3. **Given** a record with no time, **When** an answer brings limits, **Then** the new record replaces it.

### Edge Cases

- The newer record has a limit whose reset time has passed: that limit is not shown. With none left, the
  session keeps its own limits.
- The record is no reading (a text, no `limits`, a time that is not a number): the band does not change.
- The time of the record is later than the clock at the moment of the read: it counts as a record with no time.
- The limits left the account: the parts and the record go, as today. A record with a later time stays in the store,
  because another session saved it.
- The last answer of this session said that its account has no limits, for example with an API key: the session takes
  no record, also not a later one, and also not when the mod is loaded again.
- The clock of the computer was set back, so the time of the shown limits is later than now: a record with a time that
  is not later than now replaces them.
- An answer with limits that have no reset time: the session shows them and saves nothing, as today. An
  older record does not replace them.
- A new session has limits of its own at its start: it shows them and not the saved ones, as today.
- A turn, or a measure that names `rateLimits`, brings no list, or a list with no limit that can be read: the limits
  stay, with their time.
- No person at the prompt: there is no timer, so there is no extra read.
- The store fails on a tick: the band stays as it is, and the next tick tries again.
- `/clear` and a resume: the limits stay, with their time.
- Two events save or delete in the same few milliseconds, in one session or in two: the record can hold the older one
  of the two, or be gone, until the next answer ([research.md](research.md) §4).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The mod MUST save the limits as one record, `{ at, limits }`. `at` is the time of the event that
  brought them, in milliseconds.
- **FR-002**: Only these events MUST write the record: the end of a main-thread turn that has token counts above zero,
  and a measure that names `rateLimits` in `changed`. Both only with a usable list of limits: one with a limit that
  can be read, or an empty one.
- **FR-003**: The mod MUST NOT replace a saved record whose time is later than the time of the event. A record with
  the same time, with no time or with a time later than now counts as older. The one exception is two events within
  milliseconds ([research.md](research.md) §4).
- **FR-004**: On each tick of the 30-second timer, the mod MUST read the record and show its limits when its time
  is later than the time of the limits that the session shows. The whole record replaces them, and the
  mod MUST draw the band again after that.
- **FR-005**: The mod MUST NOT read the record on a tick when the session saved a reading of its own since the
  tick before.
- **FR-006**: A record with no time, or with a time later than now, MUST NOT replace any reading on a tick.
- **FR-007**: The rules of today MUST hold: a saved limit whose reset time has passed is not shown, only a limit whose
  reset time is a date is saved, and the record is deleted when the limits left the account, unless its time is later
  than the time of that event.
- **FR-008**: A record of another session MUST NOT change the cost mark, the context, the chart or the cache.
- **FR-009**: A measure that does not name `rateLimits`, and a turn that sent nothing to the model, MUST NOT replace
  limits that came from a newer record of another session, and MUST NOT bring limits back when the last own limits
  were an empty list.
- **FR-010**: The mod MUST use only `$.store`, `$.state` and the clock for this. No network, no file.
- **FR-011**: A session whose last own limits were an empty list MUST NOT take a record, on a tick or when the session
  starts again in the same process.
- **FR-012**: A time of the shown limits that is later than now MUST count as no time on a tick.

### Key Entities

- **Saved record**: the limits whose reset time is a date, and the time of the event that brought them.
- **View**: gets two times. `limitsAt` is the time of the limits that are shown. `ownAt` is the time of the last limits
  that this session got itself. Both are absent (`null`) until an event gives them.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A share that one session gets is in every other open session within 60 seconds: one tick, or two
  when the first one is skipped (FR-005).
- **SC-002**: A tick never takes a session back to a reading that is older than the one it shows. The time of a
  reading is the time of its event ([research.md](research.md) §4 and §8 give the limits of that).
- **SC-003**: An idle session does one read of the store every 30 seconds, and no write.

## Assumptions

- All sessions on one computer that have limits use the same account. The record has no account name, as today.
- The sessions use the same clock, because they run on one computer.
