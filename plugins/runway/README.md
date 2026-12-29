# Runway

One band above the Claude Code prompt that shows how much runway a session has left: the 5-hour and
7-day usage limits, the context window and the prompt cache, with the session cost and the agents
that run.

```
5h ▰▰▰▱▱▱▱▱ 36% 2h30m │ 7d ▰▰▱▱▱▱▱▱ 20% 5d ~70% at reset │ ctx 80k 40% ▁▃▅▆█ +20k ~6 left │ cache 52m │ ≈ $2.08 (+$0.58 · +1.5% 5h) │ 2 agents running
```

The most urgent part comes first: an alert, then a warning, then the rest. When the window is narrow, the least urgent parts are
dropped whole, so the band is always one row. Only with [the wisp](#the-wisp) it has three, and then no part is dropped.

## The parts

| Part | What it shows |
| --- | --- |
| `5h`, `7d` | The share of the limit that is used, as a bar and a percentage, then the time until the limit resets. |
| `ctx` | The tokens in the context and the share of the window. Then a chart of the context after each of the last 8 prompts, what the last prompt added, and how many prompts fit before the window is full. |
| `cache` | The time before the prompt cache goes cold. After that, the next message writes the whole context again, which uses much more of your limit. |
| Cost | The session cost, as `/cost` totals it. In brackets: what the last prompt added, in dollars and in points of the 5-hour limit. `≈` means an account with usage limits, where the figure is what the API would charge and not a bill. |
| Agents | The number of agents that run now, and the total in this session. |

### The limit bar

The bar has 8 cells. A filled cell (`▰`) is a share that is used. The bar also knows how much of
the window's time has passed:

- A filled cell in green is use that is fine.
- An empty cell in green is time that passed and that you did not use: your margin.
- A filled cell in yellow or red is use ahead of the clock, while the part warns: you use the limit faster than time
  passes.

When a window starts again, its bar empties cell by cell, down to the new share. The share and the time are the new ones
at once.

When your pace would reach the limit before it resets, the part adds `ends in 40m`: the time until
the limit ends at this pace. An early reading gives a wild pace, so this forecast waits. For
`5h` it starts when 30 minutes have passed and 5% is used. For `7d` it starts when one full day has passed and 15% is
used, because one busy day says little about the week. When the 7-day limit would end within 24 hours, the forecast
starts sooner: after 16 hours 48 minutes.

When your average pace does not reach the 7-day limit, the `7d` part adds `~70% at reset`: the share that is used when
the limit resets, at that pace. It starts when one full day has passed and 15% is used. The text is dim, and the part
never shows it together with `ends in`. It takes only room that is left in the band, so a narrow band can leave it out.

Do you work from Monday to Friday? Turn on `Count only workdays` of this mod in `/config`. The clock of the `7d` part
then stands still from Saturday 00:00 to Monday 00:00, in the time zone of your computer. So a normal workweek gives no
warning. What you use in a weekend still counts. `ends in` and the time to the reset stay real times, and an end that
falls in a weekend moves to Monday. The full day and the 24 hours in the rules of the `7d` part are then hours of
workdays, and the 16 hours 48 minutes are 12 hours of workdays in a usual week. So on Friday evening the part can be red
and say `ends in 2d8h`. The `5h` part does not change.

The `5h` part also looks at the pace of the last 15 minutes. When you start to use the limit fast, the average since
the start of the window stays low for some time, but the recent pace shows it at once. The part shows the sooner of the
two ends. The recent pace needs two readings that are at least 2 minutes apart. When the share does not rise any more,
the end moves away again.

When the recent pace ends the limit within 30 minutes, `ends in` changes between red and dim every 1.5 seconds. This
pulse stops 2 minutes after the last new reading, or as soon as the pace is lower. The text then stays red while the end
is near.

When a prompt takes 1 point of the 5-hour limit or more, the share burns into its new value for a moment. The last digit
glows after a cheap prompt. From 3 points, the whole number burns, for less than a second:

```
38%   the old value
3▓%
▒▓▒
░▒░
41%   the new value
```

Do you want no animations? Turn on `Less motion` of this mod in `/config`. The band then shows each new figure at once,
and a red `ends in` does not pulse. The colours mean the same as before. "Reduce motion" of Claude Code does not turn it
on, because the mod does not read the settings of Claude Code.

### The states

| Part | Yellow | Red |
| --- | --- | --- |
| `5h` | The average pace or the recent pace reaches the limit before the reset, or 90% is used | The limit is reached, or it ends in 30 minutes or less |
| `7d` | The average pace reaches the limit before the reset, once the forecast has started, or 90% is used | The limit is reached, or it ends in 24 hours or less |
| `ctx` | 75% of the window, or 10 prompts left or less | 90% of the window, or 3 prompts left or less |
| `cache` | One sixth of its life is left, or the model changed | Cold |

The cache part can also say:

- `cache warm`: a turn runs, and each request renews the cache.
- `cache: model changed · 412k to rewrite`: you changed the model with `/model`. A cache belongs to one
  model, so the next message writes the context again. The figure is the size of that context.
- `cache cold · 289k to rewrite`: the cache lapsed. The figure is the context that the next message
  writes again.
- `· new task? /clear`, after a cold cache with 100,000 tokens or more: when your next message is for a new task, `/clear`
  avoids that cost. `/compact` does not avoid it, because it reads the whole conversation again first. A narrow band can
  leave this text out. The mod only shows it, and never runs a command.
- `cache compacted`: the session was compacted. The next answer writes a new cache.
- `· 70% read`: less than 90% of the last turn's input came from the cache.

Each bar of the context chart has a colour of its own: green under 75% of the window, yellow from 75% and red from 90%.
All colours are in the [configuration page](https://github.com/tmathura/claude-runway/blob/main/docs/configuration.md#colours).

## The details of a part

In the desktop app, put the pointer on a part. A small card above it shows the details:

| Part | The card says |
| --- | --- |
| `5h`, `7d` | The clock time of the reset. With a forecast: the clock time at which the limit ends, or for `7d` the share that is used at the reset |
| `cache` | The clock time at which the cache goes cold, and how much came from the cache at the last count |
| Cost | What each figure in the brackets means |

You miss no warning and no cost without the card: those are in the band itself. The terminal and VS Code show no card,
because a terminal cuts off what is above the band and VS Code does not support it. The band is the same there.

With [the wisp](#the-wisp), a full-screen terminal has room for the card, so it shows there too. The card of a part in the
first two rows then opens below the part. It has one line when that fits. When it does not fit, the terminal can cut off a
part of the card: the `cache` card then shows only the time at which the cache goes cold. A wider window helps.

Nobody has seen the card in the desktop app yet: only its tests ran. If it is cut off or hard to read, please open an
issue.

## The wisp

The wisp is a small character with two eyes, at the right edge of the band. It is off until you pick one for `Wisp` of
this mod in `/config`:

| Pick | The wisp |
| --- | --- |
| `water` | Blue, with one tip |
| `fire` | Violet, with two tips |
| `earth` | Green, with a small leaf |
| `air` | Turquoise, with a tip that curls to one side |

[This picture](https://github.com/tmathura/claude-runway/blob/main/docs/wisps.svg) shows the four. They show the same
states. Each one has its own shape and colours while it is calm, while Claude works, while agents run and in the race.
When a limit is reached, the cache is cold, a part is red or yellow, or a prompt cost much, all four look the same. Only
the short start of the sleep still has the look of your wisp.

- With the wisp, the band has 3 rows, and each part has its own: `5h` and `7d` in the first one, `ctx` and `cache` in the
  second, the cost and the agents in the third. A yellow or red part comes first in its row.
  [This picture](https://github.com/tmathura/claude-runway/blob/main/docs/wisp-band.svg) shows it.
- It needs Claude Code 2.1.331 or later. On an older version, leave `Wisp` off: with the wisp on, the band does not show
  while the wisp has room.
- It shows only when there is room: 3 rows, and enough columns for the wisp beside each of them, also for the flames while
  agents run, with 4 free columns more to appear. Otherwise it goes away, and the band is one row as before. It never pushes out a part.

The wisp shows the state of the session. When more than one of these holds, it shows the first one:

| The session | The wisp |
| --- | --- |
| A limit is reached | A small ember, until the reset |
| The cache is cold, and no other part is red | Grey and asleep, with a `z` |
| A part is red | Red, with wide eyes. It shakes for a moment |
| A part is yellow | Yellow, with wide eyes and a drop of sweat |
| Agents run | Small flames beside it, one for each agent, three at most |
| Claude works | It looks up toward the text, with three dots beside it. A dot that would cover text is left out |
| Claude waits for you | Calm |

Two things play once, and then the wisp shows the state again:

- **A prompt took 1 point of the 5-hour limit or more:** the wisp turns orange, and sparks fly out.
- **A limit window started again and its bar empties:** it races along the band and back, with a trail of colours. Only
  then it goes over the text, for 4 seconds at most, and never over a yellow or red part.

It moves for 2 seconds at most when a state starts or when you click it, and then stands still. With `Less motion` on, it
never moves and only changes its look.
[This picture](https://github.com/tmathura/claude-runway/blob/main/docs/wisp-states.svg) shows each state, with the water
wisp.

The wisp is an extra sign: the band says the same as text. One exception: before the first answer, and after a
compaction, the band has no text for a running turn, and only Claude Code itself says that it works.

### The wisp and the mouse

In a full-screen terminal, with Claude Code 2.1.337 or later, the wisp reacts to the mouse:

| You | The wisp |
| --- | --- |
| Put the pointer on it | A calm wisp gets wide eyes. A card beside it says why it looks as it does, such as `Red: 7d is at 88%, ends in 9h` |
| Click it | Plays its move again. While agents run or Claude works, it plays its calm move |
| Click it a third time | Jumps. Three clicks later it spins, and so on in turn. The ember always jumps |
| Click it five times in five seconds | Turns red and shakes for a moment: `Stop poking me` |
| Click `change` in the card | Is the next one of the four: water, fire, earth, air, and water again |

- Click slowly. Claude Code takes clicks less than half a second apart as a double-click, and copies the text under the
  pointer to your clipboard. The mod cannot turn that off.
- The wisp that you pick with `change` stays, also in new sessions. Another value for `Wisp` in `/config` takes its place.
  An open session shows the new wisp after its next start.
- With `Less motion` on, a click moves nothing. Five fast clicks still give a red wisp for a moment, but it stands still.
- To use the full screen, type `/tui fullscreen`. In any other terminal, in the desktop app and in VS Code, the wisp does not react
  to the mouse.

## The messages

When the `5h`, `7d` or `ctx` part turns red, the mod also shows one short message, such as `5-hour limit: 92% used, ends in
12m`. It goes away after 8 seconds, and it makes no sound.

- A limit window gives one message at most, in one of your open sessions. The context gives one, and can give one again
  after a compaction, `/clear`, a resume or a new start of Claude Code.
- When two parts turn red at the same time, you get the message for the most urgent one only: a limit that is reached,
  then the limit that ends first, then the context. The band shows both, when it has room for them.
- To turn the messages off, change `Limit messages` of this mod in `/config`.

## Install

```
claude plugin marketplace add tmathura/claude-runway
claude plugin install runway@tmathura-runway
```

Or, at the prompt of a terminal session:

```
/plugin install runway --marketplace tmathura/claude-runway
```

It needs Claude Code 2.1.323 or later, and [the wisp](#the-wisp) needs 2.1.331 or later. The mod API is early access, so a later build can change it.

## What the figures are

- The limits, the context and the cost are the figures that Claude Code reports. They are the same
  as `/usage`, `/context` and `/cost` show.
- An account with no usage limits (an API key, Bedrock, Vertex) has no `5h` and `7d` parts.
- The prompt cache lives 5 or 60 minutes, counted from the end of the last turn. The mod takes the life from the
  last answer that says which kind of cache it wrote. Until then it guesses: 60 minutes on an account with usage
  limits and 5 minutes on any other.
- The forecasts are estimates from the present pace. `~6 left` is the mean growth of the last
  prompts divided into the room that is left in the window. Claude Code compacts the session before
  the window is full, so the compaction comes some prompts earlier.
- Every open session shows the newest limits that any session on this computer got. An idle session catches up within
  a minute. A new session shows them at its start. A session whose account has no limits, for example with an API key,
  shows none after its first answer.
- When two sessions get an answer within milliseconds, the older one of the two can stay until the next answer.
- `+1.5% 5h` is how far the 5-hour figure of your account moved since the end of the prompt before, or since
  the start of the session. What another session used in that time is in it, because Claude Code learns the limits only from
  an answer. So a cheap prompt can also make the share burn, when another session used a lot.
- After `/clear` the limits stay, and the context chart, the cache time and the last prompt's cost
  start again.

## Privacy

The mod only watches. Every hook passes its event on unchanged: the mod never changes, delays or
refuses anything, and it never sends a message to Claude. Its short messages show on your screen only.

It makes no network request and reads no file. It reads the figures that Claude Code gives it:
token counts, limits, cost, the model id, and the state of each agent. It does not read the text of
a prompt, an answer or a tool call.

It keeps the latest limits reading in the plugin's local storage, so that a new session can show
it. It keeps the view of the present session (the figures above and the context size after each of
the last 8 prompts, and the 5-hour readings of the last 15 minutes) in the session's memory only.
When you click `change`, it also keeps in the local storage which wisp you picked, as two numbers.

## How it works

```mermaid
flowchart LR
  A[session.start<br>session.measure<br>turn.complete<br>session.compact] --> B[view<br>in $.state]
  C[30-second tick] --> B
  B --> D[parts<br>pure functions]
  D --> E[order by urgency<br>fit to the width]
  E --> F[one row, or 3 with the wisp,<br>above the prompt]
```

The files under `hooks/lib/` are pure functions, tested with `node --test` from the repo root.
`hooks/runway.ts` is the only file that calls Claude Code.

## Credits and license

The idea of one band with the limits against the clock, the prompt cache and the cost follows
`token-weather-usage` by Eric Cologni ([augiefra/claude-mods](https://github.com/augiefra/claude-mods),
Apache-2.0). No code was copied. Apache-2.0 license: see
[LICENSE](https://github.com/tmathura/claude-runway/blob/main/LICENSE) and
[NOTICE](https://github.com/tmathura/claude-runway/blob/main/NOTICE).
