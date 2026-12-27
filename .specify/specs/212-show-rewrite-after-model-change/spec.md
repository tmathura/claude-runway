# Feature Specification: Show the size of the rewrite after a model change

**Feature Branch**: `feature/212-show-rewrite-after-model-change`
**Created**: 2026-12-27
**Status**: Draft
**Input**: GitHub issue #212, "Show how much the next message writes again after a model change".

## Clarifications

### Session 2026-12-27 (planning)

- When the cache is past its life and the model changed too, the part shows the model change, as before
  ([research.md](research.md) §1).
- This is a minor release, because the band shows a new figure.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The size of the rewrite after a model change (Priority: P1)

A person changes the model with `/model`, and sees how many tokens the next message writes again.

**Why this priority**: it is what the issue asks for. A cold cache shows this size already, and the cost is the same.

**Independent Test**: end a turn with one model, change the model, and read the `cache` part.

**Acceptance Scenarios**:

1. **Given** 412,000 tokens in the context, **When** the model is another one than the one that wrote the cache, **Then**
   the part is yellow and says `cache: model changed · 412k to rewrite`.
2. **Given** a changed model, **When** the person goes back to the model before while its cache is warm, **Then** the part
   shows the countdown again.
3. **Given** a changed model and no token count, or a count of zero, **When** the band draws, **Then** the part says
   `cache: model changed` only.
4. **Given** a band of 80 columns where no other part warns, **When** the model changed, **Then** the band is one row and
   shows the whole text.

### Edge Cases

- The cache is past its life and the model changed: the model change shows, in yellow.
- A narrow band: the text is 18 characters longer with a size such as 412k. It can push out a calm part that fitted
  before. When other parts warn too, or when the band has less room than the text, the `cache` part itself can go, by
  the present rule for a narrow row. A part never shows in half.
- A reading with no token count: the last known count stays while the context window has the same size, as in the `ctx`
  part. With another window size there is no count, and FR-002 holds.
- A running turn after a model change: the part says `cache warm`, as before.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: After a model change, the `cache` part MUST show the tokens that the next message writes again, with the
  same text and from the same code as the cold state.
- **FR-002**: With no token count, or a count that is not above zero, the part MUST show `cache: model changed` only.
- **FR-003**: The part MUST stay yellow, in one colour, and MUST win over the cold state, as before.
- **FR-004**: The part MUST show tokens only, no price.
- **FR-005**: The states in the mod's README MUST name the size.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With 412,000 tokens in the context, a model change shows `412k to rewrite`.
- **SC-002**: Only the two tests that the issue names change their expected result.
