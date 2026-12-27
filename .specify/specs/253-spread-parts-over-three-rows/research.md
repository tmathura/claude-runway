# Research: Spread the parts of the band over three rows when the wisp is on

Decisions for #253. The plan comparison is in the issue.

## §1 Fixed rows (2026-12-27)

**Decision**: each part has one row, by its subject (FR-001 in [spec.md](spec.md)). The owner agreed to it in chat. The
present function `arrange` orders each row by itself, so the order and the extra texts follow the rules of today inside a
row.

**Rejected**: leave out the agents text when the row is full (the first proposal). The person then loses the number of the
agents, and one long row stays. **Rejected**: put the parts in the first row that has room. A part would then jump between
the rows. **Rejected**: the most urgent parts in the top row. The colour shows the urgency already, and the parts would jump
too.

## §2 The room for the flames (2026-12-27)

**Decision**: the room of row 3 comes from the drawing and the places of the flames in `acts.ts`, and not from a number of
its own, so that the two cannot drift apart. It is kept for the number of agents that run, three at most, also while
another state hides the flames.

**Rejected**: always room for three flames. The wisp would go away sooner than it must. **Rejected**: room only in the
state "agents run". The wisp would then come and go when a part changes its colour.

## §3 The other small drawings (2026-12-27)

The dots of a running turn, the sparks and the `z` are in rows 1 and 3, which had no text before.

**Decision**: a small drawing with a cell on a text is not drawn at all. The scene of the race says that it may cover text;
no other scene does.

**Rejected**: keep room for them too. A running turn would push out the extra text of the `7d` part, so the row would change
at the start and at the end of each turn. **Rejected**: draw only the cells that are free. Half a drawing looks like an
error.

## §4 The cards (2026-12-27)

The type file of the mod API says that a `Box` with `position: "absolute"` is "painted over those before it". A card that
opens upward is painted after the row above it, so it shows on top. A card of row 1 that opens downward would be painted
before rows 2 and 3, so their text would be on top of it.

**Decision**: with the wisp, a card of row 3 opens upward, as today. A card of rows 1 and 2 opens downward, and is drawn
after the three rows, so that it is on top of them. It is then no child of its part, so both name the same hover group
(`scope` of `hover`). Claude Code 2.1.323, the oldest version that the mod supports, knows this name: its type
file was read on 2026-12-27. While the pointer moves from a part down onto its card, the card stays, and the
part below it shows its own card only after the pointer left the first one. An upward card of 0.19.0 does the same to what
is above it. **Known limit**: the wisp now shows in narrower
windows, where the two lines of the `cache` card do not fit in one line. A terminal then shows only the first one, the time
at which the cache goes cold. That is why the card opens downward: upward, only the last line shows.

**Rejected** (it was the first decision, and the plan review found it): every card opens upward, so that a terminal cuts off
the cards of the two limits, which 0.19.0 with the wisp showed. **Rejected**: the limits in row 2. The owner agreed to them
in row 1. **Rejected**: all cards downward. A card of row 3 would then be below the band.

## §5 The place at the right edge (2026-12-27)

**Decision**: the drawing moves one column to the right, and the place stays 10 columns. So three columns are empty before
it, which gives the `z` and the shake one free column to the text.

**Rejected**: a place of 9 columns (Copilot CLI). The `z` would stand against the text of its row.
