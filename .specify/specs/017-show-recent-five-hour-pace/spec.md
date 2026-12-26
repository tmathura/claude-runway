# Feature Specification: Show the recent pace of the 5-hour limit in the band

**Feature Branch**: `feature/17-show-recent-five-hour-pace`
**Created**: 2026-12-26
**Status**: Draft
**Input**: GitHub issue #17, "Show the recent pace of the 5-hour limit in the band".

## Clarifications

### Session 2026-11-15 (owner's decisions, from the issue)

- The figure reads as an end time, `ends in 2h27m`. No rate.
- The part shows one `ends in`: the sooner of the end from the average pace (today) and the end from the recent pace.
- The span is 15 minutes, one constant. The recent pace needs at least 2 readings in the span that are at least
  2 minutes apart.
- The colour follows the rule of today for `ends in`.
- Only the `5h` part. The `7d` part stays as it is.
- Readings of other sessions count, each with its own time.
- The readings are in the view in `$.state`, cut to the span on each new reading.

### Session 2026-12-26 (planning)

- The shape tag of the view is `view-4`. The issue says `view-3`, but #16 used that one.
- The span ends at the newest reading, and the pace is counted up to now. So the forecast fades while no new reading
  comes, and it stops when the newest reading is older than the span ([research.md](research.md) §1).
- Two reset times less than one minute apart are the same window ([research.md](research.md) §2).
- At a normal pace nothing new shows: there is no `ends in`, as today.
- A lower share in the same window does not start the kept readings again. It hides the recent pace until the share is
  back ([research.md](research.md) §5). The issue names a lower share as a sign of a reset; a reset has another reset
  time too.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See a burst before the limit is gone (Priority: P1)

A person starts work that uses the 5-hour limit fast. The `5h` part says when the limit ends at the pace of the last
minutes, although the average pace since the start of the window is still low, or cannot be told yet.

**Why this priority**: it is the whole ticket.

**Independent Test**: give a session two readings, 35% and 41%, 15 minutes apart, 4h32m before the reset, and read
`ends in 2h27m` in the warning colour.

**Acceptance Scenarios**:

1. **Given** readings of 35% and then 41%, 15 minutes apart, 4h32m before the reset, **When** the band draws, **Then**
   the `5h` part ends with `ends in 2h27m` in the warning colour.
2. **Given** a recent pace that ends the limit within 30 minutes, **When** the band draws, **Then** the part and its
   `ends in` have the error colour.
3. **Given** a slow rise that does not reach the limit before the reset, **When** the band draws, **Then** the recent
   pace adds nothing.
4. **Given** an end from the average pace and an end from the recent pace, **When** the band draws, **Then** the part
   shows one `ends in` with the sooner one.
5. **Given** readings of 35% and then 47%, 15 minutes apart, 2h30m before the reset, **When** the band draws, **Then**
   the part ends with `ends in 1h6m`, although the average pace does not reach the limit before the reset.
6. **Given** a session that takes a newer reading of another session, **When** the band draws, **Then** that reading
   counts for the pace with the time of its own answer.

---

### User Story 2 - Never a figure from too little or from two windows (Priority: P1)

**Independent Test**: give a session readings on both sides of a reset, and see no recent pace.

**Acceptance Scenarios**:

1. **Given** one reading only, or two less than 2 minutes apart, **When** the band draws, **Then** only the average
   pace is used.
2. **Given** a newest reading that is older than 15 minutes, **When** the band draws, **Then** only the average pace is
   used.
3. **Given** a reading with a later reset time than the ones before, **When** the band draws, **Then** no earlier
   reading counts, until there are enough new ones.
4. **Given** a reading with a lower share and the same reset time, **When** the band draws, **Then** there is no recent
   pace. **When** the next reading is as high as the highest kept one, **Then** the earlier readings count again.

### Edge Cases

- A reading with no reset time, or one that is not a date: it is not kept, and the part draws as today.
- Limits of the start of a session, and a saved record with no usable time: they have no time, so they are not kept
  ([016 research](../016-newest-saved-limits-reading/research.md) §2).
- A measure that does not name the limits brings no reading, also when it changes the shown share. The timer brings
  none.
- The clock was set back: a kept reading that is later than now does not count, and the next reading replaces it.
- The share did not rise in the span: no recent pace.
- The limit is reached: `reached`, as today.
- `/clear` and a resume: the readings stay, because the pace is the account's.
- A list of limits with no 5-hour limit, or an empty one: the kept readings stay as they are, and there is no `5h` part.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The mod MUST keep the 5-hour readings of the last 15 minutes in the view, each with its time, its share
  and its reset time. Only an answer, a measure that names the limits, or a saved reading with a usable time adds one.
- **FR-002**: The kept readings MUST be of one window with no fall of the share. A reading of a later window starts
  the list again, and one of an earlier window is not kept while a reading of the later window is in the span. A
  reading of the same window with a lower share than a kept one is not kept. A new reading replaces the kept ones that
  are not earlier than it. This happens mainly after a clock was set back, because an older saved record is never
  taken (#16).
- **FR-003**: The recent pace MUST be the rise from the oldest kept reading to the newest one, over the time from the
  oldest one to now. There is none when the two are less than 2 minutes apart, when the share did not rise, when the
  newest one is older than 15 minutes or later than now, or when the shown limit is of another window or has a lower
  share than the newest one.
- **FR-004**: The `5h` part MUST show one `ends in`: the sooner of the end from the average pace and the end from the
  recent pace. An end counts only when it comes before the reset.
- **FR-005**: The tone and the colours of the part MUST follow the shown end by the rules of today.
- **FR-006**: The `7d` part MUST NOT change.
- **FR-007**: One pure function MUST say when the shown end comes from the recent pace and is in the alert range, for
  the part and for #19.
- **FR-008**: The readings MUST be in `$.state` only. No network, no file, no new record in `$.store`.

### Key Entities

- **Share reading**: the time of the event that brought a 5-hour limit, the share, and the reset time.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The example of the issue shows `ends in 2h27m` at once with the second reading. Today it shows nothing.
- **SC-002**: The band is one row at 80 columns with the new figure.
- **SC-003**: With no recent pace, the text and the colours of the band are the same as in 0.2.0.
