# 0022. Show a short message when a part turns red

- Status: accepted
- Date: 2026-12-26
- Source: ticket [#216](https://github.com/tmathura/claude-runway/issues/216). The owner asked for the recommended answers on 2026-12-26.

## Context

The band warns with colour only. A person who does not look at the band, or who has collapsed it, can reach a limit with no notice. Record [0016](0016-show-fast-usage-as-a-pace-figure.md) dropped a toast (a short message that goes away by itself) for a share that jumps. Its reason was not recorded.

## Options considered

- **No message.** Dropped: a person who does not look at the band misses the warning.
- **Messages at fixed shares, such as 80% and 90%.** Dropped: the mod would have a second set of limits next to the colours. claude-deck, where the idea comes from, does this.
- **A message for yellow too.** Dropped: yellow stays a colour in the band.
- **One message when a part turns red, with an option to turn it off.** Chosen.

## Decision

The mod shows one short message when the `5h`, `7d` or `ctx` part turns red. It comes at most once for each limit window, across all sessions on the computer, and at most once for the context until a compaction, `/clear`, a resume or a new start. When two parts turn red at the same time, only the most urgent one gives a message. It is on by default, and one option in `/config` turns it off.

This case is different from the one in record 0016. A jump of the share is only news. A red part means that the person must act soon.

## Consequences

- Record 0016 stays in force: there is no message for a share that jumps.
- Principle I does not change. "MUST NOT send a message" is about messages to the session. A toast leaves the transcript and the model untouched.
- The mod keeps the name and the reset time of each window that had its message, or whose message gave way to a more urgent one.
- The band stays the main place. The message says nothing that the band does not show.
