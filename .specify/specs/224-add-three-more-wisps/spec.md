# Feature Specification: Add three more wisps and let the person pick one

**Feature Branch**: `feature/224-add-three-more-wisps`
**Created**: 2026-12-27
**Status**: Draft
**Input**: GitHub issue #224, "Add three more wisps and let the person pick one".

## Clarifications

### Session 2026-12-26 (the owner, in the issue)

- The eight wizards became four wisps: water, fire, earth and air. The colours and the sign of each come from the issue.
- The merge does not wait for the owner's look at the three new wisps. A change that the owner wants is a new ticket.

### Session 2026-12-27 (planning)

- The drawings of the states with their own colours are the same for all four, also in shape
  ([research.md](research.md) §1).
- The dots of the three new tips ([research.md](research.md) §2).
- This is a minor release, because the option gets three more choices.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pick a wisp (Priority: P1)

A person picks water, fire, earth or air in `/config`, and the band shows that wisp.

**Why this priority**: this is the whole ticket.

**Independent Test**: draw the band with each value of the option, and read the wisp.

**Acceptance Scenarios**:

1. **Given** the option `wisp` is `water`, `fire`, `earth` or `air`, **When** the band draws with room for the wisp, and
   the state is `calm`, **Then** it shows the calm wisp of that element, in its colours.
2. **Given** the option is `off`, has no value, or has a value outside the list, **When** the band draws, **Then** it is
   the one row with no wisp.
3. **Given** a person picked `water` before the update, **When** the mod is updated, **Then** the blue wisp still shows,
   and looks as before.
4. **Given** any of the four, **When** there is no room for the wisp or the band is collapsed, **Then** the band is the
   same row as with `off`. When a survey is open, the mod draws nothing, as today.

### User Story 2 - Read the same states in each wisp (Priority: P1)

A person who changes the wisp finds the same states, in the same place.

**Why this priority**: a sign that differs for each wisp would have to be learned again.

**Independent Test**: compare the scenes of each state and event for the four wisps.

**Acceptance Scenarios**:

1. **Given** any of the four, **When** a limit is reached, the cache is cold, or a part is red or yellow, or when a
   prompt was costly, **Then** the still pose and its colours are the same for all four.
2. **Given** any of the four, **When** agents run, Claude works or nothing holds, and in the race, **Then** the wisp has
   the shape and the colours of its element. Its small flames and its three dots have these colours too.

### Edge Cases

- The value is no text, or is a word that every object of the language has, such as `constructor`: no wisp.
- The start of `asleep` shows two calm poses first: the calm wisp, and then the one with its eyes closed. They are those
  of the element. From the grey wisp on, all is the same for the four. The start of `reached` begins in red, as today.
- The race shows the calm wisp of the element. The four colours of its trail are the same for all.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The option `wisp` MUST have the choices `off`, `water`, `fire`, `earth` and `air`. `off` MUST stay the
  default. Any other value MUST give the same band as `off`.
- **FR-002**: Each element MUST have its own tip and these calm colours (body, light part): water `#2f8fe8` `#8fd8ff`
  with the plain tip; fire `#8b5cf6` `#d3c4ff` with two tips; earth `#2f9e44` `#8ce99a` with a small leaf; air `#0f9fa8`
  `#b5f5ee` with a tip that curls to one side.
- **FR-003**: The four MUST have the same size, the same rows below the tip and so the same eyes, in each calm pose: the
  tip in the middle, two poses in which the tip moves, the eyes closed, and the look up. The tip of water, fire and air
  goes one dot to the left and one to the right. The leaf of earth turns to the left, and comes close to its stalk.
- **FR-004**: The states, their order, their moves, their times and their places MUST be the same for the four. Only
  these MUST differ: the calm poses, also in the race and at the start of `asleep`, the small flames of `agents` and the
  dots of `works`. Every other drawing and colour MUST be the same: the still pose of `asleep`, all of `reached`, `red`,
  `yellow` and the costly prompt, the drop, the `z`, the sparks and the trail.
- **FR-005**: Without colour, no calm pose of one element MUST be the same as a pose of another element or as the
  drawing of a state.
- **FR-006**: The water wisp MUST NOT change.
- **FR-007**: A picture in `docs/` MUST show the four in each calm pose, on a dark and on a light background. The docs
  of the option MUST name the four and show or link the picture.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Tests check the standard of [docs/wisp.md](../../../docs/wisp.md) for every drawing of the four, with
  their measures and colours, and FR-005 for every pair.
- **SC-002**: Tests compare the scenes of each state and event of the three new wisps with those of water: only what
  FR-004 names differs, and it is that of the element.
- **SC-003**: A test finds the five choices and the default `off` in the manifest. Hooks tests on every surface show the
  right wisp for each choice in `calm`, `works`, `agents` and the race, no wisp when there is no room, and the band of
  `off` for a value outside the list, for no text and for `constructor`.
- **SC-004**: The present pictures `docs/wisp.svg` and `docs/wisp-states.svg` stay the same. Of the present tests, only
  the one that uses `fire` as a wrong value changes its value. Two more get cases for the new drawings, and lose none
  (changed 2026-12-27, in the implementation).
- **SC-005**: The PR links the picture, and says that the owner has not seen the three new wisps yet.
