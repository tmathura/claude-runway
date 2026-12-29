# Configuration

What the mod needs, its options, what it keeps, and the values it uses.

## Supported Claude Code versions

- The mod supports Claude Code **2.1.323 and later**. It was written and tested against the type
  file of that build.
- The wisp needs Claude Code **2.1.331 or later**. On an older version, leave `Wisp` off: with the wisp on, the band does
  not show at all while the wisp has room.
- The wisp reacts to the mouse from Claude Code **2.1.337** on. On 2.1.331 to 2.1.336, it shows
  without the mouse.
- The mod API is early access, so a later build can change it. The mod uses only what the type file
  declares, and `claude plugin validate plugins/runway` checks this.

## Install

```bash
claude plugin marketplace add tmathura/claude-runway
claude plugin install runway@tmathura-runway
```

To try a checkout without an install: `claude --plugin-dir plugins/runway`.

## Options

Change an option in `/config`. Claude Code then loads the mod again.

| Option | Default | What it does |
| --- | --- | --- |
| `Limit messages` (`alerts`) | On | Shows one short message when the `5h`, `7d` or `ctx` part turns red. When it is off, there is no message, and nothing new is saved for it |
| `Count only workdays` (`workdays`) | Off | The pace of the `7d` part counts Monday to Friday only, as whole days in the time zone of the computer |
| `Less motion` (`lessMotion`) | Off | Stops the short animations: the burn of the 5-hour share, the pulse of `ends in`, the bar that empties and every move of the wisp. The band then shows the new figures, and the wisp its new state, at once |
| `Wisp` (`wisp`) | `off` | `water`, `fire`, `earth` or `air` shows that wisp at the right edge of the band. It acts out the [state of the session](../plugins/runway/README.md#the-wisp). The band then has 3 rows, with the parts spread over them. Any other value counts as `off`. A wisp that you picked with [the mouse](../plugins/runway/README.md#the-wisp-and-the-mouse) takes the place of this value until you change it |

These are the four wisps:

![The four wisps in each calm pose, on a dark and on a light background](wisps.svg)

Do you have "Reduce motion" on in Claude Code or in your system? Then turn on `Less motion` too. The mod does not see
that choice, because it reads only its own options and no setting of Claude Code. The reason is in decision record
[0023](decisions/0023-an-own-option-for-less-motion.md).

## Surfaces

The band draws in the terminal, the desktop app and VS Code. A run with no person at the prompt
(`claude -p`) has no band, and the mod starts no timer in it.

The card with the details of a part shows in the desktop app, and with the wisp also in a full-screen terminal. The
times in it are those of the computer, with 24 hours.

The wisp reacts to the mouse in a full-screen terminal only.

## Accounts

| Account | Parts |
| --- | --- |
| A subscription, with usage limits | All parts. The cost has `≈`, because it is what the API would charge and not a bill. |
| An API key, Bedrock or Vertex, with no usage limits | No `5h` and `7d` parts. The other parts draw. |

The prompt cache lasts 5 or 60 minutes. The mod takes the life from the last answer that says which kind of cache it
wrote, and 5 minutes when it wrote both kinds. Until such an answer, the mod guesses: 60 minutes when the account has a
`five_hour` or `seven_day` limit, and 5 minutes on any other account. An older version of Claude Code, such as 2.1.323,
does not say the kind, so the guess stays there.

## What the mod keeps

| What | Where | How long |
| --- | --- | --- |
| The view of the session: the limits, the context, the context after each of the last 8 prompts, the cache counts of the last turn, the life of the cache, the cost marks, the agents count | The session's state in Claude Code (`$.state`) | The session. `/clear` and a resume reset all but the limits, the 5-hour readings, the life of the cache and the agents count |
| The 5-hour readings of the last 15 minutes, from any session: for each its time, the share used and the reset time | The session's state in Claude Code (`$.state`) | Each new reading drops the ones that are more than 15 minutes older than it. A reading of another window drops them all |
| The latest limits reading: the time of the answer that brought it, and for each window whose reset time is a date, its name, the share used and the reset time. Any other limit is not saved | The mod's local storage in Claude Code (`$.store`, key `limits`) | Until a later reading that has such a limit replaces it, from any session on this computer. Every open session reads it every 30 seconds, and shows it when it is newer than its own, unless its own last answer said that the account has no limits. A session that saved a reading of its own since the last 30 seconds skips one read. A reading that version 0.1.2 or earlier saved has no time and counts as the oldest. The mod deletes the reading when an answer shows that the account has no limits any more, unless another session saved a later one. A saved limit whose reset time has passed is not shown. At the start of a session, the mod deletes a saved reading that has no limit left in its window |
| Each limit window that had its message, or whose message gave way to a more urgent one: its name and its reset time | The mod's local storage in Claude Code (`$.store`, key `alerts`) | Until one minute after its reset time, and until another window is saved. When `Limit messages` is off, it stays until that option is on again and another window is saved |
| The wisp that you picked with `change`: its place in the order water, fire, earth, air, and the place of the value that the option `Wisp` had, both from 0 to 3 | The mod's local storage in Claude Code (`$.store`, key `wisp`) | Until the next click on `change`, or until the mod starts with another value of `Wisp`, also `off`. A value that you change and change back while no session runs is not seen |

The mod keeps numbers, times, the model id and window names only. It reads no file, and it makes
no network request.

## Fixed values

| Value | Is |
| --- | --- |
| Redraw, and the look for a newer saved reading | Every 30 seconds. The redraw also at each event |
| Cells in a limit bar | 8 |
| Prompts in the context chart | The last 8 |
| Start of the forecast from the average pace, for the 5-hour limit | One tenth of the window (30 minutes) has passed and 5% is used |
| Start of the forecast from the average pace, for the 7-day limit | One full day has passed and 15% is used. From one tenth of the window (16 hours 48 minutes) and 5% used, only an end within 24 hours counts |
| The same, with `Count only workdays` on | The hours and the tenth of the window count workdays only: 24 hours and 15%, or from one tenth (12 hours in a usual week) and 5% an end within 24 hours |
| Start of the forecast from the recent pace, for the 5-hour limit | The share rose between two readings that are at least 2 minutes and at most 15 minutes apart, and the newest one is not older than 15 minutes |
| Burn of the 5-hour share after a prompt | From a rise of 1 point: 2 frames. From 3 points: 6 frames. The frames are 150 milliseconds apart |
| Start of `~70% at reset`, for the 7-day limit only | One full day has passed and 15% is used. With `Count only workdays` on: 24 hours of workdays and 15% |
| Start of `new task? /clear`, for a cold cache only | The context has 100,000 tokens |
| Pulse of `ends in` while the recent pace is high | One change every 1.5 seconds, until 2 minutes after the newest reading at most |
| Room for the wisp | 3 rows, and 10 columns beside the text of each of them. While agents run, the third row needs 12, 16 or 20 columns for one, two, or three and more agents. To appear, also the first time, it needs 4 free columns more |
| Moves of the wisp | From 0.45 to 1.8 seconds when a state starts, 1.8 seconds for a costly prompt, 3.9 seconds for the race. The race goes 70 columns to the left at most, and ends at the last yellow or red part |
| A click on the wisp | The move of the state, or 1.2 seconds of the calm one while agents run or Claude works. Every third click gives a trick of 1.5 seconds: the jump and the spin in turn. The fifth click in 5 seconds gives the annoyed wisp for less than 2 seconds, and the count starts again |
| A message when a part turns red | Stays for 8 seconds. Two reset times that are less than one minute apart are the same window |
| Emptying bar when a limit window started again | One cell every 150 milliseconds, down to the new share. The window started again when its reset time is one minute or more later and its share is lower |

## Colours

The mod uses the colour names of the Claude Code theme, so the band follows your theme. Claude Code calls them
`suggestion`, `success`, `merged`, `warning` and `error`. There is no option for them.
The four wisps have fixed colours ([wisp.md](wisp.md)).

| Colour | Where | What it means |
| --- | --- | --- |
| Accent (`suggestion`) | The labels `5h`, `7d`, `ctx` and `cache` | Where a part starts. A label inside a yellow or red text has the colour of that text |
| Green (`success`) | The filled cells of a limit bar while its part is calm | The limit is fine |
| Green (`success`) | An empty cell of a limit bar | Time that passed and that you did not use |
| Green (`success`) | A bar of the context chart | Under 75% of the window |
| Second colour (`merged`) | The session cost | Only to tell the parts apart |
| Yellow (`warning`), red (`error`) | A part, or a piece of it, that warns | The states in the mod's README |
| Yellow (`warning`), red (`error`) | A bar of the context chart | 75% of the window or more, and 90% or more |
| Dim | The separators, the secondary figures, such as `~70% at reset`, and `new task? /clear` | Less important |
| Red (`error`) and dim in turn. With `Less motion` on, only red | `ends in` of the `5h` part | The recent pace ends the limit within 30 minutes |
| The colour of normal text | The other figures | Nothing |
| Red `#e5341d`, orange `#d75f00`, yellow `#a87b00` | The 5-hour share, only while it burns | The last prompt took 1 point of the limit or more |

The theme has no orange, so the three colours of the burn are fixed. They can be read on a light and on a dark
background.

Each warning also has its own text or figure, so the band can be read with no colour.

The limits at which a part turns yellow or red are in the
[mod's README](../plugins/runway/README.md#the-states).
