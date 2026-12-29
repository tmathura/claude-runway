# Changelog

## Runway mod

### 1.1.1

- The docs now say which Claude Code the wisp needs: 2.1.331 or later. Before that version, with the wisp on, the band does
  not show while the wisp has room, so leave `Wisp` off there.
- The mouse of the wisp needs 2.1.337 or later. On 2.1.331 to 2.1.336, the wisp shows without it.
- The mod itself did not change.

### 1.1.0

- In a full-screen terminal, the wisp reacts to the mouse. Put the pointer on it: a calm wisp looks at you, and a card says
  why the wisp looks as it does.
- A click plays its move again. Every third click is a trick: a jump, then a spin. Five clicks in five seconds annoy it.
- Click `change` in the card to get the next wisp. It stays in new sessions, until you pick another one in `/config`.
- Click slowly: Claude Code takes clicks less than half a second apart as a double-click, and copies the text under the
  pointer.
- With the pointer somewhere else, the band is the same as before. So it is in the desktop app and in VS Code.

### 1.0.1

- The red wisp has a tall flame in the middle now. Its top was flat and looked cut off.

### 1.0.0

- The first full version. Nothing that you set stops working.
- With the wisp on, the parts of the band are spread over its 3 rows: the limits, then the context and the cache, then the
  cost and the agents. The wisp now has room in a much smaller window, also while agents run.
- A yellow or red part comes first in its own row, and no part jumps to another row.
- The wisp is now at the very edge of the band.
- In a full-screen terminal with the wisp, the card with the details of a limit or of the cache opens below its part.
- With the wisp off, the band is the same as before.

### 0.19.0

- Three more wisps: pick `fire`, `earth` or `air` for `Wisp` in `/config`. Fire is violet with two tips, earth is green
  with a small leaf, and air is turquoise with a curl.
- `water` is the blue wisp as before, and `off` is still the default. All four show the same states.

### 0.18.0

- The wisp now shows the state of the session, the first one of these that holds: an ember when a limit is reached, asleep
  when the cache is cold and no other part is red, red with a red part, yellow with a yellow part, small flames beside it
  while agents run, a look at the text while Claude works, and calm.
- A costly prompt turns it orange for a moment. When a limit window starts again and its bar empties, it races along the
  band and back.
- It moves for a short time only, and `Less motion` stops every move. The wisp is still off by default: pick `water` for
  `Wisp` in `/config`.

### 0.17.0

- A new option, `Less motion`: turn it on in `/config`, and the band has no animations. Each new figure then shows at
  once. It is off by default.
- "Reduce motion" of Claude Code does not turn it on, because the mod does not read the settings of Claude Code.

### 0.16.0

- A new option, `Wisp`: pick `water` in `/config`, and a small blue flame with two eyes sits at the right edge of the
  band. The band then has 3 rows. It is off by default.
- The wisp never takes room from the band. In a small window it goes away, and the band is one row as before.

### 0.15.1

- The mod now holds the drawings of the wisp, a small flame with two eyes. The band does not show it yet, so nothing
  changes for you.

### 0.15.0

- In the desktop app, put the pointer on the `5h`, `7d`, `cache` or cost part: a small card shows its details, such as
  the clock time of the reset and what the figures in the brackets mean. The band itself does not change.
- The terminal and VS Code show no card.

### 0.14.0

- A new option, `Count only workdays`, for a workweek from Monday to Friday. The pace of the `7d` part then stands still
  in the weekend, so a normal week gives no warning. It is off by default. Turn it on in `/config`.

### 0.13.0

- When the `5h`, `7d` or `ctx` part turns red, the mod shows one short message for 8 seconds, such as `5-hour limit: 92%
  used, ends in 12m`. A limit window gives one message at most, across all your open sessions. The context
  gives one at most until the next compaction, `/clear`, resume or new start. When two parts turn red at the same time,
  only the most urgent one gives a message.
- The messages are on by default. Turn them off with `Limit messages` in `/config`. This is the first option of the mod.

### 0.12.0

- When the prompt cache is cold and the context has 100,000 tokens or more, the `cache` part adds a hint in dim text:
  `new task? /clear`. It says how to avoid the cost of a new cache when your next message is for a new task.
- The text takes only room that is left in the band. It never pushes out another part.

### 0.11.0

- When your average pace does not reach the 7-day limit, the `7d` part shows the share that is used at
  the reset, in dim text: `~70% at reset`. It starts when one full day has passed and 15% is used.
- The text takes only room that is left in the band. It never pushes out another part.

### 0.10.0

- After you change the model, the `cache` part shows how many tokens the next message writes again:
  `cache: model changed · 412k to rewrite`. A cold cache showed this size already.

### 0.9.0

- The countdown of the `cache` part now uses the life that Claude Code reports, from the last answer that
  wrote cache: 5 minutes or 1 hour. Before, the mod guessed it from the kind of your account, and the
  guess could be wrong.
- Until an answer says the life, the guess stays. So with an older Claude Code that does not report it,
  nothing changes.

### 0.8.0

- The `7d` part waits longer before it warns about your pace: until one full day has passed and 15% of
  the limit is used. So one busy first day does not turn it yellow any more.
- When your average pace ends the 7-day limit within 24 hours, the part is still red on the first day,
  from 16 hours 48 minutes on, as before. The `5h` part is the same as before.

### 0.7.0

- When a limit window starts again, its bar empties cell by cell, in 1.2 seconds at most. This holds for
  the 5-hour and the 7-day limit.
- The share and the time show their new values at once, and the width of the band does not change.

### 0.6.0

- When the pace of the last 15 minutes ends the 5-hour limit within 30 minutes, `ends in` pulses: it
  changes between red and dim every 1.5 seconds.
- The pulse stops 2 minutes after the last new reading, or as soon as the pace is lower. The text and
  the width of the band do not change.

### 0.5.0

- The 5-hour share burns into its new value after a prompt that took 3 points of the limit or more. After
  1 point or more, only its last digit glows. A cheaper prompt changes the number as before.
- The burn takes less than a second. The width of the band stays, and at any other time the band is
  still.

### 0.4.0

- A calm band has more colour. The labels have the accent colour of your theme, the filled cells of a
  calm limit bar are green, and the cost has a colour of its own.
- Each bar of the context chart is green, yellow or red by its share of the window. The limits are
  those of the `ctx` part: 75% and 90%.
- In a calm limit bar, no cell is yellow any more. The text of the band is the same as before.

### 0.3.0

- The `5h` part also uses the pace of the last 15 minutes. When that pace reaches the limit before the
  reset, the part shows `ends in` in yellow or red, also when the average pace is still low.
- The part still shows one `ends in`: the sooner of the two. The `7d` part is the same as before.

### 0.2.0

- Every open session shows the newest limits that any session on this computer got, within a minute.
  Before, a session showed the limits of its own last answer until its next one.
- The saved limits have the time of the answer that brought them. An older reading never replaces a
  newer one. Limits that an earlier version saved have no time and count as the oldest.

### 0.1.2

- Saves only the limits whose reset time is a date. Before, the mod also saved a limit with no
  reset time, which no session could show from the saved reading.
- The band of a session shows its own limits as before. A reading that is already saved stays
  until a reading with such a limit replaces it, until the account has no limits any more, or
  until its own reset times pass.

### 0.1.1

- Deletes the saved limits reading at the start of a session when it has no limit left in its
  window. Before, such a reading could stay in the mod's storage with no end.
- The band shows the same as before.

### 0.1.0

- First release: one band above the prompt.
- Shows the 5-hour and 7-day limits against the clock, with a forecast of when a limit ends.
- Shows the context window, a chart of recent prompts and the prompts left.
- Shows the time before the prompt cache goes cold.
- Shows the session cost, the last prompt's share and the agents that run.
- Puts the most urgent part first and drops the least urgent parts on a narrow window.
