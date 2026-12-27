# 0024. Spread the parts of the band over three rows when the wisp is on

- Status: accepted
- Date: 2026-12-27
- Source: the owner, after a trial of version 0.19.0 in a real session on 2026-12-27. Ticket [#253](https://github.com/tmathura/claude-runway/issues/253) has the change. This record keeps the reasons and the dropped options.

## Context

Record [0021](0021-a-wisp-in-the-band.md) puts all the text of the band in the middle one of three rows. The owner started three agents, and the wisp went away: the band adds the agents text at the moment when the wisp must show its flames, and the row was then full, also in a wide window. The two other rows stayed empty.

## Options considered

- **Leave out the agents text when the row is full.** Dropped: the person loses the number of agents, and the row stays long.
- **Put each part in the first row that has room.** Dropped: a part would jump between the rows.
- **The most urgent parts in the top row.** Dropped: the colour shows the urgency already, and the parts would jump too.
- **A fixed row for each part, by its subject.** Chosen by the owner.

## Decision

While the wisp shows, the two limits are in row 1, the context and the cache in row 2, and the cost and the agents in row 3. A yellow or red part comes first in its own row. The wisp is at the right edge, with no empty column after it. Row 3 also has room for the flames of the agents.

This changes the first answer of record 0021 (the text in the middle row). Its other answers stay.

The owner also decided that this release is version 1.0.0, the first full version. Nothing that a person set stops working.

## Consequences

- With three agents and the texts of a real session, the wisp now stays down to 78 columns, and comes at 82. It needed 153 to stay and 157 to come before.
- The constitution is now version 1.7.0. Without the wisp, the band is the same as before.
- With the wisp, the card of a part in rows 1 and 2 opens downward, because a terminal cuts off what is above the band.
