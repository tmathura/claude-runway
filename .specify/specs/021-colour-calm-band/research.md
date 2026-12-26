# Research: Give the calm band more colour

Decisions for #21. The plan comparison is in the issue.

## §1 What the colour of a bar means (2026-12-26)

**Decision**: the colour comes from the tokens of the bar as a share of the window. The issue asks for the limits of the
`ctx` part, and those are shares of the window.

**Rejected**: the drawn height. The chart draws the lowest value of the last prompts as the lowest bar and the highest
one as the highest bar. A context that grew from 10% to 20% would end with a red bar, although all is fine.

The other limits of the `ctx` part, the prompts that are left, have no value for an old bar. They do not count here.

## §2 Cells ahead of the clock in a calm part (2026-12-26)

**Decision**: green. The issue asks for the success colour on the filled cells while the part is calm, and for yellow
only where the band warns. Before the forecast starts (one tenth of the window), today's bar can have yellow cells in a
calm part. They go.

**Rejected**: keep them yellow. Yellow would then not always mean a warning.

The empty cells that are green today (time that passed with no use) stay as they are. The character tells the two
kinds of green cell apart. **Rejected**: a dim green for them. A dim run is drawn in the dim colour of the theme, so
the green would be gone.

## §3 The label of a part that warns (2026-12-26)

**Decision**: the runs that warn today stay as they are. `ctx 180k` and `cache 5m` are one yellow or red run each, with
the label in it. The label of a limit is a run of its own today, with no colour, so it gets the accent colour in each
state.

**Rejected**: the accent colour for each label in each state. It would take yellow and red away from text that has it
today.

## §4 The colour names (2026-12-26)

**Decision**: `suggestion` for the labels and `merged` for the cost. Both are names of the type `ThemeKey`, the names
that a drawn text takes, so they follow the theme of the person. Claude Code uses `suggestion` for a selected item
(blue) and `merged` for a merged pull request (purple). The type file gives the names only, so a person must check the
colours.

- `ThemeColorName`, which the issue names, holds the names for `$.theme.set` in the desktop app. Its doc says that a
  `ThemeKey` is not one of these names.
- **Rejected** for the labels: `claude`, the orange of the logo. It is too near to the warning colour.
- **Rejected** for the cost: `permission` and `remember`. They look like the accent colour.

What the colours look like in a real terminal, with a light and a dark theme, can only be judged by a person.
