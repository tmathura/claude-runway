# Research: Let the wisp react to the mouse

The trials ran on 2026-12-28 in a hidden full-screen terminal of 110 columns, with Claude Code 2.1.358 and a small trial mod.

## 1. The button is there only under the pointer

- **Decision**: the rows of the band stay as they are. After them comes one empty `Box` at the place of the wisp. It holds the
  button with the drawing and the card, both hidden until the pointer is on that place.
- **Reason**: no hook of the mod runs when the pointer moves, so the surface itself must show and hide things. In the trial,
  a click landed on the button that shows only under the pointer. So the wisp at rest needs no button, and the resting band
  does not change. The card is a child of that `Box`, next to the button with no gap. In the trial, the pointer went from the
  wisp to the card, the card stayed, and a click on `change` arrived.
- **Rejected**: a button around the drawing at rest (the first plan of Claude, Codex and Copilot CLI). It changes the
  tree of the rows for no gain, and Claude Code keeps one column at its left for a bar.

A `Button` that holds a `Box` is not inverted under the pointer. Claude Code draws a bar in its first column. The drawing uses
the 9 columns after it.

## 2. Fast clicks

- **Decision**: five clicks within five seconds make the wisp annoyed.
- **Reason**: each trial had five clicks on one place, with the same time between one click and the next. There were
  seven trials, one for each time:

  | Time from one click to the next | Clicks that arrived in each trial | Text copied |
  | --- | --- | --- |
  | 120, 250, 350 and 450 ms | 1 of 5 | yes |
  | 520, 600 and 800 ms | 5 of 5 | no |

  Claude Code takes the fast ones as a double-click. It selects the text and copies it to the clipboard. The types of a mod
  have nothing to turn this off, so the README warns of it.
- **Rejected**: fewer clicks in a shorter time. Two or three clicks are a normal way to see the move again.

## 3. The terminal only

- **Decision**: the new `Box` is drawn in the terminal only.
- **Reason**: the types of Claude Code say that VS Code and the mobile apps draw only the label of a button that holds a
  drawing. The desktop app draws a button of its own around it, and nobody can try that here.
- A terminal that is not full screen gives no pointer to a mod. The wisp then stays as it is now.
- Claude Code 2.1.323 refuses a button that holds a `Box`. The hooks tests with that version on 2026-12-29 (on a copy
  without `mono`, #255) showed that the wisp then stays without the button, and that the band stays.

## 4. The jump

- **Decision**: the wisp becomes its small flame, which goes up and down in the three rows, and then the wisp is back.
- **Reason**: the wisp fills all three rows. A step up would cut off its top, and the owner did not like a wisp that looks
  cut off (#257).
- **Rejected**: a hop to the left. It is only three columns, and it looks like the shake of the red wisp.

## 5. The spin

- **Decision**: the drawing without its eyes is the back of the wisp. The spin changes between the front and the back.
- **Reason**: it works for each kind and each state with eyes, with no new dots.

## 6. The move of a click while agents run or Claude works

- **Decision**: the calm move of the tip and the eyes, with the flames or the dots still beside the wisp.
- **Reason**: in these two states only the flames or the dots move. The card is over them while the pointer is on the wisp,
  so a person would see nothing after a click. Found by the fifth round of the plan review on 2026-12-29.
- **Rejected**: the move of the state again, as in the first plan.

## 7. Where the kind is kept

- **Decision**: in the store of the mod, as the kind and the value that the option had. Both are numbers: the place in the
  order water, fire, earth, air.
- **Reason**: a mod can read its own option, but `/config` is a setting of Claude Code, and the owner decided on 2026-12-27
  that the mod does not read those. With the value of the option next to the kind, a new pick in `/config` wins.
- **Why numbers**: Principle I allows only numbers, times, the model id and window names in the store. A number in a list of
  four says nothing about the person or the session, so the rule holds as it is, also in its purpose. Found by the first
  pass of `/speckit-analyze` on 2026-12-29. Rejected: the names `water` to `air`, which need a change of Principle I in a
  ticket of its own.
- **Rejected**: only the kind. It would win over `/config` for ever.
- **An old pick**: the mod deletes the saved kind when it is loaded with another value of the option. Otherwise it could
  come back weeks later. Found by the second round of the plan review on 2026-12-29. The types of Claude Code say that a
  changed option loads the mod again and that `session.start` then runs again, so this happens at the moment of the pick.
- **The delete**: the mod reads the store again just before it. Claude Code 2.1.358 can delete a value only while it has a
  known version (`isVersioned`, `ifVersion`). Rejected on 2026-12-29: the store of 2.1.323, the oldest supported version, has no
  `isVersioned`.
- **The wait** (2026-12-29, code review): the band does not wait for the read of the kind, and `session.start` waits for it at
  its end. The read must not hold up the band, and a very short session must still delete an old pick. Rejected: to wait for it
  before the limits, as the first version did, because it holds up the band. Rejected: no wait at all, because the session can
  end before the delete.
- **Known limit**: a value that is changed away and back while no session runs the mod cannot be seen. The saved kind then
  stays.
