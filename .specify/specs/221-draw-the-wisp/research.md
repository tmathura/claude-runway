# Research: Set the drawing standard and draw the wisp

Decisions for #221. The plan comparison is in the issue.

## §1 The drawing of the issue (2026-12-27)

The drawing in the issue does not fit its own rule. The cell at dots 3 and 4 of rows 5 and 6 holds a body dot, a light
dot and an empty dot. The cell on the other side does too. One cell has room for one colour next to an empty dot.

**Decision**: the light dot in both cells becomes a body dot, so row 5 is `.AAAEEBBEEAAA.`. The trial that the owner
approved drew it like this: its code gave such a cell the colour that most of its dots have.

**Rejected**: to fill the empty dot. The foot of the wisp gets wider, and the owner did not see that shape.

## §2 The poses and their measures (2026-12-27)

**Decision**: a cell has 2 x 2 dots, drawn with one of the characters that the issue names. The wisp is 14 x 6 dots, the
ember 10 x 2 and the small flame 6 x 2. An eye is two dots wide. Closed it is one dot high, open two and wide three.

The lower half stays the same in every pose, but for the eyes. The upper half gives the state its shape:

| Pose | Eyes | Upper half |
| --- | --- | --- |
| Calm | Open | A tip in the middle. It can move one dot to each side |
| Eyes closed | Closed | As calm |
| Eyes wide | Wide | As calm |
| Yellow | Wide | The tip leans to the right |
| Red | Wide | Three low, short flames and no tip |
| Costly prompt | Wide | Three high flames |
| Asleep | Closed | Flat, no tip |

The ember is a heap of ash with a glowing middle. The small flame is a drop with a light core.

The dots, with the letters of the issue:

```
calm             eyes closed      eyes wide        yellow
......AA......   ......AA......   ......AA......   ........AA....
....AAAAAA....   ....AAAAAA....   ....AAAAAA....   ....AAAAAAA...
..AABBBBBBAA..   ..AABBBBBBAA..   ..AAEEBBEEAA..   ..AAEEBBEEAA..
.AABEEBBEEBAA.   .AABBBBBBBBAA.   .AABEEBBEEBAA.   .AABEEBBEEBAA.
.AAAEEBBEEAAA.   .AAAEEBBEEAAA.   .AAAEEBBEEAAA.   .AAAEEBBEEAAA.
...ABBBBBBA...   ...ABBBBBBA...   ...ABBBBBBA...   ...ABBBBBBA...

red              costly prompt    asleep           ember        small flame
..............   ...AA.AA.AA...   ..............   ....BB....   ..AA..
...AA.AA.AA...   ...AAAAAAAA...   ....AAAAAA....   .AAABBAAA.   AABBAA
..AAEEBBEEAA..   ..AAEEBBEEAA..   ..AABBBBBBAA..
.AABEEBBEEBAA.   .AABEEBBEEBAA.   .AABBBBBBBBAA.
.AAAEEBBEEAAA.   .AAAEEBBEEAAA.   .AAAEEBBEEAAA.
...ABBBBBBA...   ...ABBBBBBA...   ...ABBBBBBA...
```

With the tip to the left the first row of calm is `.....AA.......`, and to the right `.......AA.....`.

## §3 What makes the picture (2026-12-27)

**Decision**: a small script writes the SVG from the drawings in the mod. A test makes the picture again and compares it
with the file.

**Rejected**: the code of the picture in the mod. A user of the mod never needs it. **Rejected**: a picture drawn by
hand. It would differ from the code after the first change.

## §4 The colours (2026-12-27)

**Decision**: the hex values of the issue:

| Drawing | Body | Light part |
| --- | --- | --- |
| Calm, eyes closed, eyes wide, small flame | `#2f8fe8` | `#8fd8ff` |
| Yellow | `#e08a10` | `#ffd34d` |
| Red | `#d93636` | `#ff9a66` |
| Costly prompt | `#f76707` | `#ffe066` |
| Asleep | `#6a7390` | `#98a2bd` |
| Ember | `#6a7390` | `#ff9a66` |

The eyes are `#1d1a2b`. The issue gives no colours for the ember and the small flame, so these are chosen here.

The rule for theme colours is about the band's texts. The wisp is a picture, and record
[0021](../../../docs/decisions/0021-a-wisp-in-the-band.md) allows coloured blocks.
