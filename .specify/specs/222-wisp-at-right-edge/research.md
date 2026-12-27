# Research: Show the wisp at the right edge of the band

Decisions for #222. The plan comparison is in the issue.

## §1 One grid (2026-12-27)

**Decision**: a new pure file, `hooks/lib/grid.ts`. It gets the parts of the row, the number of columns and the drawing,
and gives 3 rows of runs. Each cell knows the part that it came from, so that the hooks module can still put the texts
of one part in one `Box`, as the card of the details needs it.

**Rejected**: two boxes next to each other. It is simpler for a wisp that stands still, but #223 lets the wisp cross the
text, and the issue asks for the grid now.

## §2 No change of height again and again (2026-12-27)

**Decision**: the wisp needs 4 free columns more to come than to stay. The time to a reset can go from `2h1m` to `2h`
and then to `1h59m`: two characters less, then three more. With 4 columns such a change moves nothing. The hooks module
remembers for each surface if the wisp shows. The memory is a variable, like that of the animations. A reload of the mod
starts it again.

**Rejected**: 1 column (Codex) and 2 columns (Copilot CLI). Both are too few for the change above. **Rejected**: a delay
in time. It needs one more timer.

## §3 The details of a part (2026-12-27)

The card of a part is one row above the row of its part. With the wisp there is an empty row above the text, and the
terminal shows what is in the band's own rows. A card with two lines would show its last line only.

**Decision**: with the wisp, the lines of the card are in one line, with a separator between them, when this line fits
in the columns beside the wisp. Otherwise the card keeps its lines: the desktop app shows them all, as without the wisp,
and a terminal shows the row just above the text only. A line that is too long for these columns goes on in the next
row, as the default of `Text` is. **Known limit**: in a terminal such a card shows only its last words. With the wisp, a
card gets its width and its place from these columns too, so that it never covers the drawing. The trial of #218 proved
the terminal: a card on a row of the band shows there.

**Rejected**: always one line. When it does not fit, it breaks in the middle of a detail, and separate lines are easier
to read. **Rejected**: no card with the wisp. A person who turns the wisp on would lose the details.

## §4 A failure (2026-12-27)

**Decision**: one `try` around all that the wisp needs: the decision, the grid and its tree with the card. When it
fails, the band of the option off is drawn. A test makes the failure with a number of columns that no computer can hold:
the grid then cannot be made.

## §5 The drawing stays in line (2026-12-27)

The type file of the mod API says that a letter which the font of a surface does not have keeps its own width and can
move or wrap its row. The bars in the text (`▰▱`) and the blocks of the drawing can be such letters. The text is only in
the middle row, so that row of the wisp could stand beside the other two.

**Decision**: each cell of the drawing that is not empty is in its own `Box` of one column, as the type file advises.
The cells between two of them, before the first one and after the last one are together in one `Box` with the width of
its cells. So a wide letter uses the free columns after the text, and the drawing stays where it is. There are always
two free columns or more, because the place of the wisp starts with them. **Known limit**: when the wide letters
together need more than the free columns, the text can go on in the next row, and the middle row of the wisp can move.
Nobody has seen such a font yet.

**Rejected**: one `Text` for each row. It is shorter, but it is right only when the font has every letter. **Rejected**:
one `Box` for each letter of the text. A wide letter would then cover the next one. **Rejected**: cut a text that is too
wide (`wrap` of `Text`). A cut figure is a wrong figure.
