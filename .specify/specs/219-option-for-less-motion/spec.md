# Feature Specification: Keep the band still for people who asked for less motion

**Feature Branch**: `feature/219-option-for-less-motion`
**Created**: 2026-12-27
**Status**: Draft
**Input**: GitHub issue #219, "Keep the band still for people who asked for less motion".

## Why an option

Principle III asks for a reason before the mod gets an option. Motion disturbs some people, and for some it is a health
matter. The mod does not read the settings of Claude Code ([research.md](research.md) §1), so the person has to say it.
No motion for all is no answer, because the owner asked for the animations.

## Clarifications

### Session 2026-12-27 (the owner, in chat)

- The mod does not read the settings of Claude Code, also not the one row "Reduce motion".
- The mod gets an option of its own.

### Session 2026-12-27 (planning)

- The option has the title `Less motion` and the key `lessMotion`. It is off by default.
- This is a minor release, because the mod gets an option.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A band that stands still (Priority: P1)

A person turns on `Less motion` in `/config`. The band then changes only when a figure or a state changes.

**Why this priority**: it is what the issue asks for.

**Independent Test**: with the option on, play a costly prompt, a high recent pace and a reset. No timer starts but the
one of 30 seconds, and the band shows the last state at once.

**Acceptance Scenarios**:

1. **Given** the option is on, **When** a prompt takes 3 points of the 5-hour limit, **Then** the new share shows at
   once in its normal look.
2. **Given** the option is on, **When** the recent pace ends the 5-hour limit within 30 minutes, **Then** `ends in` is
   red and does not pulse. It changes its colour only when the forecast changes, as without this feature.
3. **Given** the option is on, **When** a limit window starts again, **Then** its bar shows the new share at once.
4. **Given** the option is off, missing or empty, **When** any of these happens, **Then** the
   band is the same as without this feature.

### Edge Cases

- All three events at once: no animation, and every figure is the new one.
- A reading of another session, which the mod finds at its look every 30 seconds, brings a high pace or a reset: no
  animation either.
- The times in the band still change every 30 seconds, because they are figures.
- A value of another type, such as a text in the settings file: Claude Code does not load the mod and says why, as for
  the other options that are on or off. The test run of 2026-12-27 showed this.
- The option changes while an animation runs: Claude Code loads the mod again with the new value, as it does for every
  option. The mod does nothing for it.
- "Reduce motion" of Claude Code or of the system is on, and this option is off: the animations run. The docs say so.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The mod MUST have one option in `/config`, `Less motion`, off by default.
- **FR-002**: With the option on, the mod MUST start no animation timer, and the band MUST show the last state of each
  animation at once.
- **FR-003**: With the option on, the redraw every 30 seconds MUST go on.
- **FR-004**: With the option off, missing or empty, the band MUST be the same as without this feature.
- **FR-005**: The mod MUST NOT read a setting of Claude Code, of the system or of another plugin.
- **FR-006**: The docs MUST describe the option, and MUST say that "Reduce motion" of Claude Code does not turn it on,
  and why. Both `NOTICE` files MUST credit claude-deck for the idea.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: No present test changes, and all pass with the option off.
- **SC-002**: With the option on, each of the three events, by each way that brings it, and all of them together leave
  one timer: the one of 30 seconds.
- **SC-003**: A test fails when the code of the mod has the word `config` or `isMotionReduced`, with capitals or not.
  These are the two ways to the setting ([research.md](research.md) §1). The list of calls that `claude plugin validate`
  prints has no `$.config`.
- **SC-004**: A test fails when the mod reads an option that its manifest does not have, or the other way round.
