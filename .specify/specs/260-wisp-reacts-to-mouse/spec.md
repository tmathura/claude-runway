# Feature Specification: Let the wisp react to the mouse

**Feature Branch**: `feature/260-wisp-reacts-to-mouse`
**Created**: 2026-12-29
**Status**: Draft
**Input**: GitHub issue #260, "Let the wisp react to the mouse".

## Clarifications

### Session 2026-12-28 (the owner, in chat)

- The owner asked for a wisp that reacts to the pointer and to clicks, and wants all six reactions in one ticket.
- A trick stays in the place of the wisp. The kind changes only with a button in the card, not with a click on the wisp.
- When a part does not work in a real terminal, it is left out, and the owner is told.
- The release is version 1.1.0. It is published without a reading of its band by the owner.

### Session 2026-12-29 (planning)

- "Five times fast" is five clicks within five seconds. Claude Code takes faster clicks as a double-click
  ([research.md](research.md) §2).
- The button and the card are in the terminal only ([research.md](research.md) §3).
- The tricks come in turn and not at random, so that a test can prove them.
- The kind is saved as a number, because the constitution allows no name of a wisp in the store ([research.md](research.md) §7).
- A limit that is reached shows an ember with no eyes. A spin cannot be seen on it, so its trick is always the jump.
- From the plan review: the annoyed wisp starts the count of the clicks again, but not the turn of the tricks. Otherwise a
  person who clicks fast would never see the spin.
- From the plan review: a kind that was picked with `change` holds on every surface, because it takes the place of the option.
- From the work: Claude Code 2.1.358 has a step that deletes only an unchanged value, but 2.1.323 has not. So the mod reads the
  store again before it deletes, as planned ([research.md](research.md) §7).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See why the wisp looks as it does (Priority: P1)

A person moves the pointer to the wisp. It looks at them, and a card says why it has its colour.

**Why this priority**: it is the useful part. Today the person must know the table in the README.

**Independent Test**: draw the band in the terminal in each state, and read the hidden card.

**Acceptance Scenarios**:

1. **Given** the 7-day limit is at 88% and red, **When** the pointer is on the wisp, **Then** the card says
   `Red: 7d is at 88%`, and also when the limit ends, if the band shows that.
2. **Given** the wisp is calm and still, **When** the pointer is on it, **Then** it has wide eyes in the colours of its kind.
3. **Given** the pointer is not on the wisp or on its card, and no move of a click plays, **When** the band draws, **Then** it
   looks the same as in 1.0.1 for the present kind.

### User Story 2 - See it move with a click (Priority: P1)

A person clicks the wisp, and it plays its move again, or a trick.

**Why this priority**: the owner wants to see the wisp move. A part can stay red for days, with almost no move.

**Independent Test**: press the button in each state, and let the timer run.

**Acceptance Scenarios**:

1. **Given** the wisp is red and stands still, **When** the person clicks it, **Then** it shakes once and stands still again.
2. **Given** two clicks before, more than five seconds apart, **When** the person clicks a third time, **Then** the wisp jumps. The next trick, at the
   sixth click, is a spin.
3. **Given** four clicks in the last five seconds, **When** a fifth one comes, **Then** the wisp is red and shakes, and the
   card says `Stop poking me`. After 2 seconds at most, it shows the state again.
4. **Given** `Less motion` is on, **When** the person clicks, **Then** nothing moves. The fifth click gives the still red
   wisp for 2 seconds at most.

### User Story 3 - Pick another kind (Priority: P2)

A person clicks `change` in the card, and the wisp is the next kind.

**Why this priority**: it is nice to have. `/config` does the same today.

**Independent Test**: press `change` once, then start a new session with the same store. Press it four times: the first kind is
back.

**Acceptance Scenarios**:

1. **Given** the wisp is `air`, **When** the person clicks `change`, **Then** it is `water`, and the state does not change.
2. **Given** the person changed the kind, **When** a new session starts, **Then** it has that kind.
3. **Given** the person changed the kind, **When** they pick another value for `Wisp` in `/config`, **Then** that value
   holds.

### Edge Cases

- A click during a costly prompt or a race: there is no button then, and a press that comes late does nothing.
- A new state, a costly prompt or a race starts during a move of a click: the move ends, and the new one plays.
- The wisp goes away during a move of a click, because a row has no room or a survey shows: the move ends, and no timer is
  left.
- The number of agents changes during a move of a click, a trick or the annoyed wisp, and the state stays the same: it plays to its
  end.
- A click on `change` during a move or a trick: that ends, and the new kind stands still. The card of the annoyed wisp has no
  `change`, and a press of it that comes late does nothing.
- A click while the wisp is annoyed: nothing, and it does not count.
- The store cannot be read, or holds a wrong value: the kind of the option shows.
- The answer for the saved kind comes late: the band does not wait for it. The wisp has the kind of the option, and the saved
  kind shows when it comes. A click on `change` before that wins, once the start has read the saved limits. Before that, a
  click does nothing.
- A click comes after the session has ended, or on a drawing of a kind that has changed since: nothing.
- The store cannot delete an old pick: the wisp has the kind of the option. The old pick can come back when the person picks
  the first value again.
- The store cannot be written: the new kind holds until the session ends or the mod is loaded again.
- `Wisp` is `off`: no wisp, whatever the store holds.
- The person picks another value in `/config`, also `off`, and then the first one again: the wisp has the kind of the option.
- The person changes another option in `/config`: Claude Code loads the mod again. The picked kind stays, because it is saved,
  and the clicks are forgotten.
- Two sessions are open: a change of the kind shows in the other one at its next start. When both change it, the store
  keeps the value that it wrote last.
- Another session saves a kind in the moment between that last read and the delete: this kind is lost, because the store
  of Claude Code 2.1.323 has no step that does both at once. The wisp then has the kind of the option, and one click on `change` solves it.
- `/clear`, a new conversation, or a wisp that goes away and comes back: the clicks and the turn of the tricks start again.
- The text of the card is longer than the columns beside the wisp: the card has the width of these columns, and
  the text is cut at its end.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: In the terminal, while the wisp shows and no costly prompt or race plays, the pointer on the place of the wisp
  MUST show the wisp as a button, and a card at its left.
- **FR-002**: While the pointer is there and the calm drawing stands still, the wisp MUST have wide eyes, in the tip and the
  colours of its kind. In every other scene the drawing under the pointer MUST be the one of the scene. A drawing beside the
  wisp that does not fit in the button as a whole is left out there.
- **FR-003**: The first line of the card MUST say the reason:

  | State | Text |
  | --- | --- |
  | A limit is reached | `Used up: 7d` |
  | Asleep | `Asleep: the cache is cold` |
  | Red | `Red: 7d is at 88%` |
  | Yellow | `Yellow: 5h is at 91%` |
  | Yellow, from the cache | `Yellow: the cache goes cold in 9m`, or `Yellow: the model changed` |
  | Agents | `3 agents are running`, or `1 agent is running` |
  | Works | `Claude is working` |
  | Calm | `All is calm` |

  With `5h` or `7d`, the text goes on with `, ends in 9h` when the band shows that end. With `ctx`, it goes on with `, ~3 left`
  when the band shows that.

  Red and yellow name the first part of that colour in the order `5h`, `7d`, `ctx`, `cache`, with the figure that the band
  shows. Red never names the cache, because a part with a figure is red too. With both limits used up, the text is `Used up: 5h, 7d`.
- **FR-004**: The second line MUST be `Click me`, and the third one a button `change`. Each line MUST stay on one row, so that
  `change` can be clicked in a narrow window too.
- **FR-005**: A click on the wisp MUST play the move of the present state from its start. While agents run and while Claude
  works, that move is only in the drawings beside the wisp, and the card covers them. In these two states the click MUST play
  the calm move of the tip and the eyes, and the drawings beside the wisp stand still.
- **FR-006**: Every third click since the last annoyed wisp MUST play a trick in place of the move: the jump, then the spin,
  in turn. A reached limit
  has the jump only.
- **FR-007**: When Claude Code gives the mod five clicks, and the first one is at most 5 seconds older than the fifth, the
  mod MUST show the annoyed wisp for 2 seconds at most: the red drawing, that shakes
  and then stands still. The card then has the one line `Stop poking me`. When a click would give a trick too, the
  annoyed wisp goes first. A click during it does nothing. After it, the count of the
  clicks starts again, and the turn of the tricks goes on. A trick that the annoyed wisp replaces takes no turn. Each other
  trick takes one, also the jump of a reached limit and a trick that `Less motion` leaves out. With clicks 600 to 900 ms apart:

  | Click | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
  | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
  | Plays | move | move | jump | move | annoyed | move | move | spin | move | annoyed |

  Clicks 6 to 10 come after the annoyed wisp of click 5 has ended.
- **FR-008**: A trick MUST stay in the 10 columns and 3 rows of the wisp, and in the button. It has no drawing beside it. No drawing may be cut off.
- **FR-009**: Each move that a click starts MUST take 2 seconds at most, and the wisp MUST then stand still.
- **FR-010**: A new state, a costly prompt, a race, a new conversation and the end of the wisp MUST end a move that a click
  started. A click during a costly prompt or a race MUST do nothing.
- **FR-011**: With `Less motion` on, a click MUST start no move and no trick, but it counts in the same way. The annoyed wisp is then still, for 2
  seconds at most.
- **FR-012**: `change` MUST give the next kind in the order water, fire, earth, air, and then water, at once.
- **FR-013**: The mod MUST save the kind with the value that the option had, both as the number of their place in the order of
  FR-012. It MUST use the saved kind only while the
  option has that value and is one of the four kinds. When the mod
  is loaded with another value of the option, also `off`, it MUST delete the saved kind, so that it cannot come back later. This needs a store
  that works. Just before it deletes, it MUST read the store
  again, and keep a kind that another session saved in the meantime with the present value of the option. It MUST NOT
  read or write the settings of Claude Code.
- **FR-014**: When the store cannot be read or holds a wrong value, the wisp MUST start with the kind of the option. When it cannot
  be written, the new kind MUST hold until the session ends or the mod is loaded again. The band MUST draw in each of these cases.
- **FR-015**: On every surface but the terminal, the tree of the band MUST be the one that 1.0.1 draws for the
  present kind, also when that kind was picked with `change`. The same holds for every surface without the wisp.
- **FR-016**: In the terminal, while no move of a click plays, the rows of the band MUST be the same as in 1.0.1 for the
  present kind. A move, a trick and the annoyed wisp show in the rows too, so that they go on when the pointer leaves. What is new comes after them, takes no
  room and shows nothing until the pointer is there.
- **FR-017**: The README MUST say how to use the mouse with the wisp, that this is for a full-screen terminal, and that
  clicks less than half a second apart copy text. The constitution MUST allow the button, and a decision record MUST give
  the reasons.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A person learns the reason for the colour of the wisp without the README.
- **SC-002**: In each state, one click gives a move that ends in 2 seconds or less.
- **SC-003**: No present test of a surface other than the terminal, or of the band without the wisp, changes what it expects.
- **SC-004**: In a real terminal, the pointer, the click, the trick, the annoyed wisp and `change` work, and typing after a
  click still goes to the prompt.
- **SC-005**: The PR names each surface on which nobody has tried the mouse.
