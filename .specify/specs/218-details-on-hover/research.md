# Research: Show the details of a part when the pointer is on it

Decisions for #218. The plan comparison is in the issue.

## §1 What the hover does on each surface (2026-12-27)

A probe mod drew a band of one row with a hidden card in three places. A hidden terminal of 100 columns ran Claude Code
2.1.358 in the full-screen layout, and sent the moves of the pointer.

| Surface | Hover | A card above the row | Moves the row | How it is known |
| --- | --- | --- | --- | --- |
| Terminal, full screen | Works | Is cut off: nothing of it shows | No | Tried on 2026-12-27 |
| Terminal, main screen | No pointer reaches the band | Does not show | No | The type file. Not tried |
| Desktop app | Works | Shows | No | token-weather-usage draws its card in this way in the desktop app. Not tried in our mod |
| VS Code | Is ignored | Does not show | No | The [mods reference](https://code.claude.com/docs/en/plugins/mods/reference), read on 2026-12-27: the extension ignores `hover` and `position` of a `Box`. `display` is not in that list, so a card with `display: "none"` stays hidden. Not tried |

In the same probe, a card on the band's own row did show in the terminal, on top of the parts next to it. A hidden text
in the row did show too, and moved the row.

The type file says that a `Box` with `position: "absolute"` "leaves the flow", so a card moves nothing on any surface.
It is "clipped, pointer and paint, by the region its site is in".

## §2 The place of the card (2026-12-27)

**Decision**: above the part, from its left edge, on every surface. In the terminal and in VS Code it does not show.

The surface places the card against its part, and cuts it off at the edge of the band. So the card gets the width of its
longest line, but at most the columns of the band. Without a width, a long line would wrap at the width of the part. A
card that would pass the right edge of the band moves to the left, but not past the left edge. The columns are those of
the row (`width` in `layout.ts`). The desktop app has letters of different widths, so there the place is not exact.

**Rejected**: a card on the band's own row in the terminal. It covers the parts next to it, also a red one, and the
issue says that the row does not change. **Rejected**: one more row for the card in the terminal. Principle IV wants one
row.

## §3 Clock times (2026-12-27)

**Decision**: the time of the computer with 24 hours, as `14:05`. It is rounded to the nearest minute, because the reset
times of one window can differ by some seconds. When it is on another day after the rounding, the day of the week comes
first, as `Thu 14:05`. No window is longer than 7 days, so a day of the week is enough. With a computer clock that is
days behind, the day can be of a later week. That is accepted: the row shows the long time too. The names are English,
as all texts of the band.

**Rejected**: `toLocaleTimeString`. Its form differs between computers, and a test cannot check it.

## §4 Where the texts are (2026-12-27)

**Decision**: a part gets `details`, a list of lines, next to `runs` and `extra`. `width` and `arrange` do not read it.
The functions that make the part have the figures already, so nothing is counted twice.

## §5 Which cache has a card (2026-12-27)

**Decision**: a cache whose model changed has none, whether a turn runs or not. The share of the last turn is about the
cache of the model before. A running turn with the same model keeps its card with the share. **Rejected**: the share
after a model change too. It would also change a test on `main` that compares the whole part, and the issue does not
name that test.
