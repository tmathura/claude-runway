# 0026. The wisp reacts to the mouse

- Status: accepted
- Date: 2026-12-28
- Source: the owner in the chat of 2026-12-28. Ticket [#260](https://github.com/tmathura/claude-runway/issues/260) builds it. This record keeps the change of the rules and the dropped options.

## Context

The owner wanted to see the wisp move, and asked if it can react to the pointer and to clicks. The rules did not allow it: the wisp was drawn in `Box` and `Text` only, it moved only when the session changed, and the band had the same tree on every surface (constitution, Principle IV and "The wisp").

## Options considered

- **A button around the wisp at all times.** Dropped: it changes the band at rest for no gain, and Claude Code keeps one column of a button for a bar.
- **The button on every surface.** Dropped: VS Code and the mobile apps show only the label of a button that holds a drawing, and the desktop app puts a button of its own around it. Nobody can try these here.
- **A click on the wisp changes its kind.** Dropped: a person clicks to see it move, and would lose the wisp that they picked. The card has a button for it.
- **Tricks at random.** Dropped: a test cannot prove them. They come in turn, at every third click.
- **Save the new kind in the settings of Claude Code.** Dropped: the mod does not read or write those ([0023](0023-an-own-option-for-less-motion.md)).
- **Save the name of the kind.** Dropped: Principle I allows only numbers, times, the model id and window names in the storage.

## Decision

- In the terminal, one more `Box` comes after the rows. It shows nothing until the pointer is on the wisp. Then it has the wisp as a button, and a card that says why the wisp looks as it does.
- A click plays the move again, or a trick. Five clicks in five seconds annoy the wisp for a moment.
- The button `change` gives the next kind. The mod saves two numbers in its own storage: the place of the kind in the list of the four, and the place of the value that the option had. A new pick in `/config` wins.
- Principle I stays as it is. A click changes nothing in the session, and two numbers from 0 to 3 say nothing about the person.

## Consequences

- The mouse works only in a full-screen terminal, because another terminal gives no pointer to a mod. In Claude Code 2.1.323 a button cannot hold a drawing, so there the wisp has no button.
- Clicks less than half a second apart are a double-click for Claude Code: it copies the text under the pointer. A mod cannot turn that off, so the README warns of it.
