# 0023. Give the mod its own option for less motion

- Status: accepted
- Date: 2026-12-27
- Source: the owner in chat, for ticket [#219](https://github.com/tmathura/claude-runway/issues/219).

## Context

The band has short animations, and some people want no motion on the screen. Claude Code has the setting "Reduce motion" for them. The first plan of #219 was to read that setting.

## Options considered

- **Read it with `$.config.list()`.** Dropped: the call has no filter. It gives the mod every row of the settings menu with its value, also what a person typed for another plugin.
- **Read it with a `Client` element (`isMotionReduced`).** Dropped: it gives only a yes or no, but this is still a setting of Claude Code or of the system.
- **Leave the band as it is.** Dropped: then nobody can stop the motion, also not that of the wisp when it gets motion (#223).
- **An option of the mod itself.** Chosen.

## Decision

The mod does not read the settings of Claude Code, also not one row. It gets the option `Less motion`, off by default. A test fails when the code of the mod names one of the two ways above.

## Consequences

- A person who has "Reduce motion" on must turn on `Less motion` too. The configuration page says so.
- Principle I of the constitution does not change. The mod gets its own options from Claude Code when it loads.
- The wisp will use the same option when it gets motion (#223).
