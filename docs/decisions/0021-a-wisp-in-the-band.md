# 0021. A wisp in the band

- Status: accepted
- Date: 2026-12-26
- Source: the owner, after a live trial in a terminal on 2026-12-26. The nine answers are in ticket [#220](https://github.com/tmathura/claude-runway/issues/220) too. This record keeps the dropped options.

## Context

The owner wanted a small character in the band that shows what the session does. The idea of a character that acts out the session comes from the pet in [claude-deck](https://github.com/nvr0x5/claude-deck). The rules did not allow it: the band was one row (constitution, Principle IV), the default answer to a new part is no (Principle III), and record 0017 allows no constant animation.

## Options considered

- **A wizard.** Dropped: it needs 6 to 10 rows, and it has too many small parts for a terminal.
- **A ghost.** Dropped: it is too close to the ghosts of Pac-Man.
- **A character that floats beside the prompt.** Dropped: it covers the chat, it needs the full-screen layout, and it is not possible in VS Code.
- **Rows of its own above the band.** Dropped: the owner wanted the character to be a part of the band, so that it can use the empty space of the band's own rows.
- **A band with 2 rows.** Dropped: the drawing looks like a boat, not like a flame.
- **A place at the left edge.** Dropped: the owner chose the right edge after seeing it at the left. The text of the band then starts at the left, as before.
- **A wisp, in a band with 3 rows, at the right edge.** Chosen.

## Decision

The owner agreed to nine answers:

1. Place: in the band, at the right edge. The band then has 3 rows, with the text in the middle row. The wisp has a fixed place of 10 columns.
2. Off until the person turns it on.
3. It moves only when something happens, and then stands still again. The animation that crosses the band takes 4 seconds at most, and every other one 2 seconds at most. Both are under the 5 seconds after which the web accessibility rules ask for [a way to pause or stop motion](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide). With less motion asked for ([#219](https://github.com/tmathura/claude-runway/issues/219)), there is only the still picture.
4. It goes over the text only when a limit window starts again, and the text comes back at once. At other times it stays in its place or in empty space.
5. The band goes first: with fewer than 3 rows, or when the text and the wisp do not fit side by side, the wisp goes away and the band is one row again.
6. Of the session, it uses only the figures and states that the mod had on that day (version 0.7.0). Principle I does not change. It does not read the names of tools.
7. It is drawn as text, with coloured block characters in `Box` and `Text`. `Raster` stays out, as record 0017 says.
8. The pictures are drawn for this repo. An AI tool may draw them, and `NOTICE` then says so. Each drawing is in a picture in the repo, so that the owner can look at it, also after the merge. No drawing copies the art of another mod, a game or a brand.
9. It is a part of the `runway` mod, not a mod of its own.

The binding rules are in "The wisp" in the [constitution](../../.specify/memory/constitution.md).

## Consequences

- The constitution is now version 1.6.0. Without the wisp, its rules for the band are the same as before.
- Record 0017 stays in force: the wisp has no constant animation.
- A change that the owner wants in a drawing is a new ticket.
- The place of the text has changed since: the parts are now spread over the three rows ([0024](0024-spread-the-parts-over-three-rows.md)).
- The tickets: [#221](https://github.com/tmathura/claude-runway/issues/221) (drawing), [#222](https://github.com/tmathura/claude-runway/issues/222) (its place in the band), [#223](https://github.com/tmathura/claude-runway/issues/223) (states and motion) and [#224](https://github.com/tmathura/claude-runway/issues/224) (more wisps).
