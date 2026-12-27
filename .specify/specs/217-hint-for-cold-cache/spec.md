# Feature Specification: Say what to do when the cache is cold and the context is large

**Feature Branch**: `feature/217-hint-for-cold-cache`
**Created**: 2026-12-27
**Status**: Draft
**Input**: GitHub issue #217, "Say what to do when the cache is cold and the context is large".

## Clarifications

### Session 2026-12-27 (planning)

- There is one hint, `new task? /clear`, from 100,000 tokens ([research.md](research.md) §1 and §2).
- The hint takes only room that is left in the row, after the share at the reset of the `7d` part
  ([research.md](research.md) §3).
- This is a minor release, because the band shows a new text.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Avoid the cost of a cold cache (Priority: P1)

A person comes back after a pause. The band says that the next message writes a large context again, and which command
avoids that when the next task is a new one.

**Why this priority**: it is what the issue asks for. Today the band gives the cost and no way out.

**Independent Test**: give a cold cache and a size of the context, and read the `cache` part.

**Acceptance Scenarios**:

1. **Given** a cold cache and a context of 289,000 tokens, **When** the band draws with room for it, **Then** the part
   says `cache cold · 289k to rewrite · new task? /clear`, and the hint is dim.
2. **Given** a cold cache and a context of less than 100,000 tokens, or of unknown size, **When** the band draws,
   **Then** there is no hint.
3. **Given** a cache that is not cold, or a changed model, **When** the band draws, **Then** there is no hint.
4. **Given** a row with no room for the hint, **When** the band draws, **Then** the hint is not there, and all else in
   the row is the same as today.

### Edge Cases

- 99,999 tokens: no hint, although the part shows the size as `100k`. 100,000 tokens: the hint shows.
- Room for the share at the reset or for the hint, but not for both: the share at the reset shows.
- A narrow band often has no room for the hint, also at 80 columns.
- The `cache` part itself has no room: the hint goes with it.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The `cache` part MUST end with the hint `new task? /clear` when the cache is cold and the context has
  100,000 tokens or more, and the row has room for it.
- **FR-002**: The hint MUST NOT show in any other state of the cache, or when the size of the context is not known.
- **FR-003**: The hint MUST be dim. The rest of the part stays red.
- **FR-004**: The hint MUST NOT push out a part or the share at the reset of the `7d` part.
- **FR-005**: The mod MUST only show the text. It never runs a command.
- **FR-006**: The states in the mod's README MUST name the hint and say why it is `/clear` and not `/compact`, and both
  `NOTICE` files MUST credit the idea.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Both sides of the size are tested: 99,999 tokens give no hint, and 100,000 tokens give it.
- **SC-002**: At every width from 1 to 200 columns, the row without the hint is the same as the row of today.
