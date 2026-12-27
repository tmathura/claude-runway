# Feature Specification: Take the life of the prompt cache from the reported figures

**Feature Branch**: `feature/211-cache-life-from-figures`
**Created**: 2026-12-27
**Status**: Implemented
**Input**: GitHub issue #211, "Take the life of the prompt cache from the figures that Claude Code reports".

## Clarifications

### Session 2026-12-27 (planning)

- A turn that wrote cache of both kinds counts as 5 minutes ([research.md](research.md) §2).
- The life that was seen stays until a turn names another one, also after a compaction, a change of the model, `/clear`
  and a resume ([research.md](research.md) §3).
- The oldest supported version does not have the two counts, so the guess stays in use there
  ([research.md](research.md) §1).
- This is a minor release, because the band shows another countdown in the same situation.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The countdown follows the cache that was written (Priority: P1)

A person sees a countdown that starts from the life of the cache that their last turns wrote, also when the kind of the
account says something else.

**Why this priority**: it is what the issue asks for. Today the band can show up to 60 minutes for a cache that is cold
after 5.

**Independent Test**: end a turn with the two counts, and read the `cache` part.

**Acceptance Scenarios**:

1. **Given** an account with a 5-hour or a 7-day limit, **When** a turn wrote only 5-minute cache, **Then** the countdown
   starts from 5 minutes.
2. **Given** an account with no limits, **When** a turn wrote only 1-hour cache, **Then** the countdown starts from 60
   minutes.
3. **Given** a turn that wrote cache of both kinds, **When** it ends, **Then** the countdown starts from 5 minutes.
4. **Given** a life of 5 minutes, **When** one sixth of it (50 seconds) is left, **Then** the part is yellow, and when
   nothing is left, it is red and says `cache cold`.

---

### User Story 2 - A turn that says nothing about the life keeps the last one (Priority: P1)

Most sessions have turns that only read the cache. The countdown then goes on with the life that was seen before.

**Why this priority**: without it, the countdown would jump between two lives from turn to turn.

**Independent Test**: end a turn that names a life, then one that does not, and read the part.

**Acceptance Scenarios**:

1. **Given** a session that saw a life, **When** a turn only reads the cache, **Then** the countdown uses that life.
2. **Given** a session that saw no life, **When** the band draws, **Then** it shows the same as today: 60 minutes with a
   5-hour or a 7-day limit, 5 minutes without one.
3. **Given** a session that saw a life, **When** the person runs `/clear`, resumes another conversation, compacts the
   session or changes the model, **Then** the life stays for the next answer.

### Edge Cases

- One of the two counts is absent, negative or no number: both are ignored, and the last life stays.
- Both counts are zero: the turn wrote no cache of a known life, and the last life stays.
- An update of the mod in a running session: the view starts empty, as after each change of its fields. The guess
  holds until a turn names a life.
- The turn has no token counts at all, for example after an interruption: nothing about the cache changes, as today.
- The two counts are right, but another token count of the turn is absent or wrong: the life counts all the same.
  The countdown still starts at the last turn with right counts, as today.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The `cache` part MUST count down from the life that the last turn with a named life wrote.
- **FR-002**: A turn of the main thread names a life when both counts are numbers of 0 or more and at least one is above
  0. It is 5 minutes when the 5-minute count is above 0, and 60 minutes otherwise.
- **FR-003**: A turn that names no life MUST keep the life that was seen before.
- **FR-004**: With no life seen, the part MUST use the guess of today.
- **FR-005**: `/clear`, a resume, a compaction and a change of the model MUST keep the life.
- **FR-006**: The part MUST turn yellow when one sixth of the life is left, as before.
- **FR-007**: The mod MUST NOT get a new hook or an option, and MUST NOT read an environment setting.
- **FR-008**: `docs/configuration.md` and the mod's README MUST say where the life comes from, and when it is a guess.

### Key Entities

- **The life of the cache**: how long the cache of the last turns lives, in milliseconds, or nothing when no turn named
  it. It is a part of the view, and lives as long as the session's process.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: An account with limits whose turn wrote only 5-minute cache counts down from 5 minutes. In 0.8.0 it counts
  down from 1 hour. The part shows whole minutes, rounded down, as before: `cache 5m` at the exact time of the answer, and
  `cache 4m` one millisecond later.
- **SC-002**: Each test on `main` passes with no change of its expected result.
