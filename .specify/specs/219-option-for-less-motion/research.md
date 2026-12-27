# Research: Keep the band still for people who asked for less motion

Decisions for #219. The plan comparison is in the issue.

## §1 How the mod knows it (2026-12-27)

**Decision**: an option of the mod itself, `userConfig.lessMotion`. Claude Code hands a mod its own options when it
loads the mod, so no call for settings is needed. The owner decided on 2026-12-27 that the mod does not read the
settings of Claude Code.

**Rejected**: `$.config.list()`, the first plan of the issue. It has no filter. It gives every row of the settings menu
with its value, also free text of other plugins. Principle I allows only figures.

**Rejected**: a `Client` element. Its `isMotionReduced` tells the mod whether the person asked for less motion, and
nothing else. But that answer comes from the setting of Claude Code or of the system, and the owner does not want the
mod to read these. The animations would also have to move into that element.

**Rejected**: no change. Then the wisp (#223) has no way to stand still for these people.

## §2 Where the option acts (2026-12-27)

**Decision**: one function, `canPlay`, says if an animation may start: with a person at the prompt, and with the option
off. It is asked at each place that starts one: the end of a turn, a measure, and the look of every 30 seconds. The band
without an animation shows the last state already, so nothing else changes. `canTalk` does the same for the messages.

**Rejected**: a `play` that jumps to the last frame, as Copilot CLI planned. The option would have to go through every
function between the hook and `play`.

## §3 A test for the manifest (2026-12-27)

**Decision**: a test compares the options that `runway.ts` reads with the ones in `plugin.json`. The plan review
rejected this point of Copilot CLI, because the test kit was thought to give a mod only the options of its manifest. The
implementation showed that this is wrong: without the entry, every test of the hooks still passed.

## §4 A value that is not on or off (2026-12-27)

**Decision**: off, missing or empty is off. Any other type is no case of the mod: Claude Code does not load the mod with
it.

**Rejected**: any value other than `true` counts as off. This was the first text of FR-004. The test run of the
implementation showed that such a value never reaches the mod.
