# Research: Say what to do when the cache is cold and the context is large

Decisions for #217. The plan comparison is in the issue.

## §1 The hint is `/clear` (2026-12-27)

**Decision**: one hint, `new task? /clear`. The Claude Code docs were read on 2026-12-27:

- With a cold cache, `/compact` reads the whole history again as input that is not in the cache, and "costs the most
  when you resume an old session" ([prompt caching](https://code.claude.com/docs/en/prompt-caching)). So it does not
  avoid the cost that the band shows.
- `/clear` costs nothing, and is for a switch to other work
  ([costs](https://code.claude.com/docs/en/costs)). It leaves the conversation behind, so the hint asks `new task?`
  first.

**Rejected**: `/compact` from 100,000 tokens and a new thread from 300,000, as token-weather-usage does. The reason that
it gives is right for each size: a compaction reads the whole context at each size. The docs name no size at which the
advice changes. **Rejected**: `new session` with no condition. It does not say how, and a person who goes on with the
same task needs the conversation.

## §2 From 100,000 tokens (2026-12-27)

**Decision**: the hint starts at 100,000 tokens, in a window of any size. What a cold cache costs follows the number of
tokens that are written again, and not the share of the window. The docs name no size, so this is our choice: it is the
size at which token-weather-usage starts its hint. Below that, the cost is small. The count is the one that the part
shows, before it is rounded.

## §3 A narrow row (2026-12-27)

**Decision**: the hint is an extra text of the part, as the share at the reset of the `7d` part. Each extra text is added
on its own when the row has room, in the reverse of `DROP_ORDER`, whatever the urgency of the parts. So the share at the
reset comes first and the hint last. No new list is needed.

**Rejected**: both extra texts or none. A row with room for the share at the reset alone would then show nothing.
