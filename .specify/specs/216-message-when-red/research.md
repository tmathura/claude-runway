# Research: Show a short message when a limit is about to run out

Decisions for #216. The plan comparison is in the issue. The API was read in the type file of Claude Code 2.1.323, the
oldest version that the mod supports.

## §1 What is red (2026-12-27)

**Decision**: a new pure file, `hooks/lib/alerts.ts`, calls `limitPart` and `contextState` and takes what has the tone
`alert`. `contextState` holds the rules of `contextPart` ([plan.md](plan.md)), because the result of `contextPart` has
no share and no prompts left. So the message and the band use the same rules. It does not look at the row, so a part
that has no room counts too.

**Rejected**: fixed shares such as 80% and 90%, as claude-deck uses (the owner said no). **Rejected**: the checks in
`runway.ts`. The rules of this project want logic in pure files.

## §2 One message for each window (2026-12-27)

**Decision**: the key `alerts` in `$.store` holds a list of `{ kind, resetsAt }`. The mod writes the entry first and
shows the message after that. When the write fails, a limit gives no message. The context needs no store, so it still
can.

- A list, not one entry for each window name: two sessions with two accounts would else replace each other's entry, and
  the message would come at each tick.
- An entry goes some time after its reset (FR-008). The list then holds a few entries at most.
- Inside one session, a look that uses the store stops a second one, for the time of one tick at most (§7). The next
  tick looks again (FR-006).
- Two sessions can read the list at the same instant, before one of them writes. Then both show the message once. When
  their red windows differ, the second write can also drop the entry of the first one, and a later look shows that
  message once more. The store of 2.1.323 has no write that depends on what was read. Codex named that write, which came
  in a later version.

**Rejected**: a higher lowest version for that write. People with an older version would lose the whole mod for a case
that needs two sessions within a few milliseconds and costs one message more.

## §3 The most urgent one (2026-12-27)

**Decision**: a reached limit, then the limit that ends first, then the context. A limit stops the work until its reset.
A full context is compacted by Claude Code itself. All red parts of one look count as told: a second message some
seconds later would be a second message about the same moment, and the band shows both parts.

## §4 The context (2026-12-27)

**Decision**: a value in the memory of the module, not in the store and not in the view. It belongs to one conversation.
The mod does not look at the context while `isCompacted` is true, because the count is then from before the compaction.
The first answer after it sets that to false.

## §5 The option (2026-12-27)

**Decision**: `userConfig` in `plugin.json`, one boolean with the name `alerts` and the default `true`. Claude Code
draws it in `/config`, and loads the mod again after a change. `claude plugin validate` of 2.1.358 passes with it.

## §6 Principle I (2026-12-27)

`$.ui.toast` "leaves the transcript and the model untouched" (type file). "MUST NOT send a message" in Principle I is
about messages to the session. The owner decided this in the issue.

## §7 The look and its event (2026-12-27, during the implementation)

**Decision**: a hook starts the look and does not wait for it. A store that is slow or does not answer can then never
hold an event (Principle I). The hook reads the counter of `forget` at its start, because inside one event the view can
be older than the counter of now. `session.start` reads it after its own `forget`.

**Rejected**: the earlier plan, with the look at the end of the work of each hook and the counter read inside the look.
**Rejected**: a start of the look with `$.clock.after`, as the guide of the API says for long work. The look is short,
and a test mod in a real session of 2.1.358 read the store 200 times and showed its message after the event.

**Risk**: a look that is cut off between the write and the message gives no message for that window. The band shows the
part in red.

**Changed in code review round 1**: a look has a start time, not only a flag. With the flag, one look that never ended
would stop all later messages of the session (found by all three code reviews).

**Changed in code review round 2**: a new look does not use the store while an older look still waits for it. In round
1, the new look took the place of the old one and called the store again. A store that never answers then kept a red
context quiet while a limit was red, and an old write could undo a newer one (found by all three code reviews).

**Risk**: when an answer never comes, the limits give no message until the mod loads again. When the answer of a write
comes late, its window is saved and gives no message. The band shows them in red.
