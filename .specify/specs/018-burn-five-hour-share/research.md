# Research: Burn the 5-hour share into its new value after a prompt

Decisions for #18. The plan comparison is in the issue.

## §1 The old value (2026-12-26)

**Decision**: the share of the mark, which is the share at the end of the prompt before. The rise is counted from it, so
the first frame and the rise tell the same story.

**Rejected**: the share that the band showed just before the end of the answer. Claude Code reports each whole point
during the answer (`session.measure`), so that figure is often the new one already, and the burn would start from it.

## §2 The rise (2026-12-26)

**Decision**: the figure that the cost part shows as `+3.0% 5h`: the difference to the mark, rounded to a tenth. A
difference of two decimal numbers is not exact (17.4 - 14.4 gives a little less than 3), and the band must not show
`+3.0%` with only an ember.

## §3 A new figure during the animation (2026-12-26)

**Decision**: the animation keeps its new value. A draw uses the frame only when the shown share is that value. Claude
Code sends a measure after each answer, mostly with the same share. If each measure ended the animation, it would
never be seen. When another share comes, the band shows it at once, and the timer runs to its end in under 1 second.

**Rejected**: cancel the timer on each other share. It needs a check in three more places and saves at most 5 redraws.

## §4 The frames (2026-12-26)

The issue gives the full burn. It leaves the ember open: "2 frames".

**Decision**: the last digit glows (`4▒%`), then the new value shows in yellow. The old value does not come back, so a
cheap prompt stays quiet.

For the wider patterns, the characters go on in turn: `▒▓▒▓` and `░▒░▒` for 4 characters, `▒▓` and `░▒` for 2.

## §5 The colours and motion (2026-12-26)

The theme has no orange, so the fire has colour codes, as the issue allows. The contrast of each one:

| Colour | On white | On black | On `#1e1e1e` |
| --- | --- | --- | --- |
| Red `#e5341d` | 4.3 | 4.8 | 3.8 |
| Orange `#d75f00` | 3.8 | 5.5 | 4.4 |
| Yellow `#a87b00` | 3.8 | 5.5 | 4.4 |

A light yellow cannot be read on white, so the yellow is dark.

Claude Code tells only a `Client` element that a person wants less motion, and not a hook that draws text. The animation
is short, starts on an event and has no large area, as decision record 0017 asks. **Rejected**: a `Client` element for
one run of text; it needs a module of its own.

## §6 When the animation starts (2026-12-26)

**Decision**: in the change of the view that brings the new share. The write of the view redraws the band. If the
animation started after it, the new value would show for a moment before the old one.

Claude Code runs the change again when another write came first. So the change itself ends the animation before it, and
not the start of the event: else the first timer would be lost and could not be cancelled.

## §7 Changes while building (2026-12-26)

- The start of the burn is in a `try`: when its timer fails, the hook still saves the limits. **Rejected**: no `try`,
  as in the other hooks.
- `shownShare` is in `lib/format.ts`. **Rejected**: `lib/limits.ts`, as first planned: `limits.ts` uses `burn.ts`, so
  the two files would import each other.
- Five tests on `main` read the band just after a rise of 1 point or more. They now wait for 1 second first.
  **Rejected**: a smaller rise in these tests, because it would change what they check.
- A counter tells `turn.complete` that a `/clear`, a resume or a new start came while it ran. Such an old answer
  starts and ends no animation. **Rejected**: only cancel the timer at these events, as first planned: the answer
  could start it again just after them.
