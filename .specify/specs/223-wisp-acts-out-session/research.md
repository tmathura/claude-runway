# Research: Let the wisp act out the state of the session

Decisions for #223. The plan comparison is in the issue.

## §1 A scene is a drawing with more drawings beside it (2026-12-27)

**Decision**: a new pure file, `hooks/lib/acts.ts`, has a list of scenes for each state and event. A scene is one
drawing of the wisp, how far it stands from its place, and the small drawings beside it. Each state also has
its still pose. `gridOf` gets a scene in place of a drawing. A drawing alone is still a scene, so its present calls
stay.

New drawings, because the present ones do not have them: a wisp that looks up to the left, a dot, a drop and a `z`. The
eyes go one row up and one dot to the left. A step to the left in the same rows breaks the rule of two colours in a
cell. The sparks and the trail are the dot in other colours.

**Rejected**: a second kind of cell for the letter `z`. The `z` is drawn with dots, as every other part of the wisp.

## §2 Where the state comes from (2026-12-27)

**Decision**: from the parts that the band shows, with their colours. So the wisp and the text can never disagree.
`reached` needs more than the colour, so `limits.ts` gets a small function that uses the same reading as the text.

The constitution limits the wisp to the figures and states of version 0.7.0. `isWorking` is one of them: that version
read it for the `cache` part. Principle I allows it as well as today: it is a state of the session and no text.

The issue says that the wisp shows nothing that the band does not show as text. A running turn shows there as
`cache warm`. In the first turn of a session there is no cache reading yet. Claude Code itself then shows in words that
it works, just above the band.

So `works` can come with no text of the band. The issue also asks that the wisp follows `isWorking`, and the two cannot
both hold in the first turn. A wisp that says "waits" during a turn would be wrong, so `isWorking` wins.

**Rejected**: `works` only next to the text `cache warm` (Codex). **Rejected**: a new text for a running turn, and the
points of the last prompt also with no cost (Codex). The default answer to a new part is no (Principle III), and the new
share of the limit shows already.

## §3 When a move starts (2026-12-27)

`isWorking` comes only with the draw, and a cache gets cold only by time. So no event tells that a state starts.

**Decision**: the draw compares the state with the last one of the same surface. When it differs, the draw starts the
move of that surface. Each surface has its own, so that a surface that draws later does not play it again on the others.
The two events are of the whole session: they start where the burn and the emptying bar start today, and play on all
surfaces. They end each move of a surface. An event knows the surfaces that showed the wisp when it started, and forgets
each one that draws without it, so nothing plays late. The first draw of a surface, and the first one after `/clear` or
a resume, starts no move: the state did not start then. The draw waits for the clock, the model and the view. So it
notes `talk.contexts` before them. That count goes up after the view of the new conversation is written, and the states
are forgotten at the same moment. A draw with an older count leaves the states and the moves alone. `era` goes up before
the write, so a draw between the two would keep the old state. The moves end before the write, and once more when the
states are forgotten, for a draw that starts one during the write.

The costly prompt uses the rise that the burn uses: rounded to one decimal, and with the use of other sessions in the
same time. The band shows the same figure, so the wisp and the text agree.

**Rejected**: one state or one move for all surfaces. Two surfaces that differ for a moment would start the move again
and again.

**Rejected**: a look at the state every 30 seconds only. The wisp would then start to work up to 30 seconds late.

## §4 The race (2026-12-27)

**Decision**: 26 frames of 150 milliseconds, 3.9 seconds. The wisp goes to the left by whole columns until the end of
the last yellow or red part, the left edge or 70 columns, whichever comes first, and then back. These parts are always
the first ones in the row. 70 columns are the way of the trial that the owner saw. A longer way looks like jumps.

The text under the wisp is not in the tree for that moment. A part can then be in two pieces, and a card needs one box
for its part. So the parts have no cards while the race runs.

**Rejected**: a race over a part with a colour, with a hole in the wisp there. It would look broken.
