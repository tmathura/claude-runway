# Architecture

How the mod is built. Paths are relative to `plugins/runway/`. The supported versions and what the
mod keeps are in [configuration.md](configuration.md). How to look after an installed mod is in
[operations.md](operations.md). What each part of the band means is in the
[mod's README](../plugins/runway/README.md).

## Overview

Claude Code loads one hooks module, `hooks/runway.ts`. Its hooks only watch: each one passes its
event on unchanged, except the draw hook, which returns the band's row when the band has a part.
The hooks keep one value, the view of the session, in the state that Claude Code
gives a mod. When Claude Code draws the row above the prompt, the render hook reads the view and
the time, and pure functions turn them into the parts of one row, or of 3 rows with the wisp.

```mermaid
flowchart LR
  subgraph Claude Code
    EV["session.start<br>session.end<br>session.measure<br>turn.complete<br>session.compact"]
    TICK["clock, every 30 s<br>and faster in an animation"]
    DRAW["ui.render, AbovePrompt"]
  end
  EV --> HOOKS["hooks/runway.ts"]
  TICK --> HOOKS
  HOOKS --> VIEW[("view<br>in $.state")]
  HOOKS <--> STORE[("latest limits<br>and their time,<br>windows that had<br>a message<br>in $.store")]
  HOOKS --> TOAST["$.ui.toast<br>a part turned red"]
  DRAW --> HOOKS
  VIEW --> PARTS["lib: one function per part"]
  PARTS --> LAYOUT["lib/layout.ts<br>order and fit"]
  LAYOUT --> ROW["Box and Text<br>one row,<br>or 3 with the wisp"]
```

## Modules

| File | What it does |
| --- | --- |
| `hooks/runway.ts` | The hooks. It is the only file that calls Claude Code (`$`). It reads the figures, updates the view, starts the 30-second timer, runs the short animations and draws the row. |
| `types/index.d.ts` | The state contract: the types of the view. Claude Code checks each state key of the mod against it. The types are written here once, and `lib/view.ts` reads them from here. |
| `hooks/lib/view.ts` | The view and the functions that give a new view after each event: a measure, a turn's end, a compaction, `/clear`, an agents reading, a saved limits reading. |
| `hooks/lib/limits.ts` | The `5h` and `7d` parts: the bar, the time to the reset, the forecast, how long a high recent pace pulses, and the emptying bar after a reset. |
| `hooks/lib/workdays.ts` | The time from Monday to Friday between two moments, and the moment at which such a time has passed. |
| `hooks/lib/burn.ts` | The burn of the 5-hour share after a prompt: when it runs, and the text of each frame. |
| `hooks/lib/context.ts` | The `ctx` part: the tokens, the share, the chart, the last change and the prompts left. |
| `hooks/lib/cache.ts` | The `cache` part and its states. |
| `hooks/lib/meters.ts` | The cost part and the agents part. |
| `hooks/lib/layout.ts` | Builds every part, orders them by urgency, and drops whole parts until the row fits the width. |
| `hooks/lib/alerts.ts` | The short messages: which parts are red, the most urgent one, and the windows that had their message. |
| `hooks/lib/wisp.ts` | The drawings of the four wisps, the function that finds the one of the option, and the function that changes dots into characters with colours. The standard is in [wisp.md](wisp.md). |
| `hooks/lib/acts.ts` | The state that the wisp shows, and the scenes of each state, of a costly prompt, of the race and of a click, for each of the four wisps. |
| `hooks/lib/poke.ts` | The wisp and the mouse: what a click does, the reason in the card, the next kind, and the check of the saved kind. |
| `hooks/lib/grid.ts` | The band with the wisp: the row of each part, if the wisp has room, how far the race can go, and the 3 rows of cells with the text and the scene. |
| `hooks/lib/format.ts` | Text for spans of time, clock times, token counts and money, and the shown number of a share. |
| `tests/runway.test.ts` | The hooks tests, run by `claude plugin test`. |

The files under `hooks/lib/` are pure. They take the view and the time as arguments and return
data. They do not import from `claude-code`, so `node --test` runs them without Claude Code. Their
tests are in `tests/` at the repo root.

## From an event to the view

```mermaid
sequenceDiagram
  participant CC as Claude Code
  participant H as hooks/runway.ts
  participant V as view ($.state)
  participant S as saved limits ($.store)
  CC->>H: session.start
  H->>S: read the kind of the wisp that was picked with the mouse, or delete it when the option has another value (the band does not wait for it)
  H->>S: read the saved limits
  H->>V: saved limits whose reset is ahead, and the start marks
  H->>CC: start the 30-second timer (only with a person at the prompt)
  H->>S: when a reading is saved and none of its limits has its reset ahead: read again, then delete if that is still so
  CC->>H: session.measure (a figure moved)
  H->>V: limits, context, cost
  H->>S: when the measure names the limits: save them with the time, unless the saved ones are later, or delete the saved ones when the limits left the account (configuration.md)
  CC->>H: turn.complete (main thread)
  H->>V: limits, context after this prompt, cost, cache counts, model, time
  H->>S: after an answer, save or delete the limits, as after a measure
  H->>CC: when the answer took 1 point of the 5-hour limit or more: start the timer of the burn
  CC->>H: frame, every 150 ms, 6 times at most
  H->>CC: draw again, and stop this timer after the last frame
  H->>CC: when a new reading shows that a limit window started again: start the timer of the emptying bar
  CC->>H: frame, every 150 ms, 8 times at most
  H->>CC: draw again, and stop this timer after the last frame
  H->>CC: when a new reading shows a high recent pace: start the timer of the pulse
  CC->>H: step, every 1.5 seconds, for 2 minutes after the reading at most
  H->>CC: draw again, and stop this timer after the last step
  CC->>H: tick, every 30 seconds
  H->>S: read the saved limits, unless this session saved its own since the last tick
  H->>V: the saved limits, when their time is later than that of the shown ones
  H->>S: at the start, after a measure, after an answer and at each tick, when a limit is red: read the windows that had a message, and save the new ones
  H->>CC: then show one message, for the most urgent red part that had none
  CC->>H: session.compact (after it happened, main thread)
  H->>V: cache marked as compacted
  CC->>H: session.end
  H->>V: reason clear or resume: reset the conversation's figures, keep the limits
  H->>CC: any other reason: stop the timer
  H->>CC: each reason: stop every animation
```

- Each hook ends with the result of `next(e)`, with one exception: the draw hook returns its own row
  when the band has a part. The mod changes no event and no other result.
- An absent or wrong context or cost figure keeps the last good one. The band can then show an
  older figure and not an empty part.
- The view keeps two times: the time of the limits that it shows, and the time of the last limits that this session
  got itself. When they differ, the limits came from another session. Then only an answer, or a measure that says that
  the limits moved, replaces them with the session's own. A session whose last answer said that the account has no
  limits takes none from another session.
- The view keeps the 5-hour readings of the last 15 minutes, for the recent pace. Only limits with a time get in: those
  of an answer, of a measure that names the limits, and of a saved reading. A lower share in the same window, or a
  reading of a window that is over, is an older figure and stays out.
- An animation is no part of the view. `runway.ts` keeps it in a variable, and one function there (`play`) runs its
  frames. `session.start` and `session.end` end it. An animation starts only with a person at the prompt and with
  `Less motion` off.
- The next answer ends the burn too. While the shown share is not the one that the burn goes to, the band shows it as it
  is.
- The number of steps of the pulse is set when a reading comes, because between two readings only the time changes. A new
  reading starts it again, or ends it when the pace is not high any more.
- One timer empties the bars of both windows. A new reading with another share for such a window, or a reset time that is
  one minute or more away, ends it. A reading with the same limits does not.
- A red part gives a message only once. The window of a limit is saved before its message shows, so that a store that
  cannot be written gives no message at each tick. `runway.ts` remembers in a variable that the context had its message.
  Between a compaction and the next answer, the count of the context is an old one and gives no message.
- A subagent's turn does not count as a prompt. It changes only the agents count.
- A function in `lib/` that gets an absent or wrong figure returns "no reading". A hook has no
  `try`: if a call on Claude Code fails, Claude Code skips that hook and runs the rest. The start of an animation and
  the look for a message have one, so that they can never stop the hook that saves the limits.
  The code of the wisp has one too, so that the band stays.

## One draw

```mermaid
sequenceDiagram
  participant CC as Claude Code
  participant H as render hook
  participant L as lib/layout.ts
  CC->>H: ui.render, AbovePrompt (width, a turn runs or not)
  H->>H: a survey holds the row: yield
  H->>L: describe(view, time, model)
  L-->>H: the parts that have a reading
  H->>L: arrange(parts, width)
  L-->>H: parts in order, as many as fit
  H-->>CC: one Box with the row, or nothing
```

- The order is alert, then warning, then calm. Inside one state it is `5h`, `7d`, `ctx`, `cache`,
  cost, agents.
- A row that is too wide loses whole parts: the calm ones first, and inside one state agents, cost,
  `cache`, `ctx`, `7d`, `5h`.
- With the wisp on, the draw hook first asks `lib/grid.ts` if there is room for it. If there is, the band is one grid of
  cells with 3 rows, and `arrange` orders each row by itself. If there is not, or when that code fails, the hook draws the
  one row as without the wisp.
- There is room when each of the 3 rows fits beside the wisp. The third row also needs room for the flames of the agents
  that run, also while another state hides them, so that a new colour does not take the wisp away. The other small drawings
  get no room: one that would cover text is left out. Only the race covers text.
- The wisp needs 4 free columns more to come than to stay, so that a figure that gets longer and shorter does not change
  the height of the band again and again. `runway.ts` remembers for each surface if the wisp shows.
- The state of the wisp comes from the parts of the band and from `isWorking`. No event tells that a turn starts or that
  a cache gets cold, so the draw finds a new state: it compares the state with the last one of the same surface, and
  starts the move. Each surface has its own move. The first state of a surface, and the first one after a start,
  `/clear` or a resume, comes with no move.
- A costly prompt and a window that started again are events of the wisp. They start where the burn and the emptying bar
  start, on every surface that shows the wisp then. An event ends the moves, and a surface that draws without the wisp
  leaves it. No timer of the wisp runs when none is left. A race ends a costly prompt, but not the reverse, because the
  limits of an answer can come just before the end of its turn.
- A draw that began before `/clear` can end after it. It notes `talk.contexts` when it begins, and leaves the wisp alone
  when that count is higher at the end.
- While the race runs, the parts have no card, because the wisp can cut the text of a part in two.
- A part can have lines of details. The draw hook puts them in a hidden `Box` in the `Box` of the part, and the surface
  shows it while the pointer is on the part. No hook runs for it. The width and the order of the row do not count it.
  `layout.ts` gives its width and its place, so that it stays inside the columns of the band. With the wisp, it stays in
  the columns beside the wisp, and its lines are in one line when that fits, because a terminal shows only what is on the
  rows of the band.
- With the wisp, the card of a part in the first two rows opens downward. A later `Box` is painted over an earlier one, so
  these cards come after the 3 rows. They are not in the `Box` of their part then: a hover group (`scope`) ties the two.
- A part can have an extra text (`~70% at reset`, `new task? /clear`). It is added after the parts are chosen, and only
  when the whole row then still fits. So it never pushes out a part. When two parts have one, the `7d` part gets the room
  first, and then the `cache` part: the reverse of the order above, whatever the state of the parts.
- The rows use `Box` and `Text` only, so one tree draws in the terminal, the desktop app and
  VS Code.
- In the terminal, one more `Box` with a key comes after the rows and the cards, at the place of the wisp. It takes no room. Its two
  children are hidden until the pointer is on it: the button with the drawing, and the card at its left. There is no gap
  between them, because the card would close on the way to it. No hook runs for the pointer. A press of a button runs its
  `onPress`.
- A click plays its scenes in the place of the move of the state, with the same timer, and in the rows too. So a new
  state, an event or the end of the wisp ends it like every other move. The clicks are in the record of the surface. A
  press can come after a change of the wisp, so it first checks that the session
  runs, and that the wisp is the same, of the same kind and in the same state.
- The band does not wait for the saved kind, only for the saved limits. The wisp shows the kind of the option until the
  answer comes. A click on `change` before that wins, once the start has set its timer. Before that, a click does nothing.
  `session.start` waits for the answer only at its end, so that a short session still deletes an old pick.
- From 2.1.331 to 2.1.336, Claude Code refuses a button with a drawing. The code of the button has its own `try`, so the wisp then
  stays without it.
- Before 2.1.331, Claude Code refuses the prop `mono` on a `Box`, which the band with the wisp uses. It refuses it after the
  hook has ended, so a `try` cannot help, and the band does not show while
  the wisp has room. The wisp is not supported there.

## State

The view has a shape tag (`view-5`). When a later version changes the view's fields, it changes the
tag, and Claude Code then gives that version an empty view and not the old one.
