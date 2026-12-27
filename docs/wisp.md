# The wisp: drawing standard

The wisp is a small flame with two eyes. This page says how to draw it. The rules for its place, its motion and what it
may read are in "The wisp" in the [constitution](../.specify/memory/constitution.md), and the reasons are in decision
record [0021](decisions/0021-a-wisp-in-the-band.md).

![Every drawing of the wisp, on a dark and on a light background](wisp.svg)

The drawings are in `plugins/runway/hooks/lib/wisp.ts`, as rows of dots. The picture above is made from them.

## Size and characters

- A drawing is made of dots. One cell of the terminal has 2 x 2 dots, drawn with one of the characters
  `▘▝▀▖▌▞▛▗▚▐▜▄▙▟█`. A cell is about twice as high as it is wide, and so is a dot.
- The wisp is 14 dots wide and 6 dots high: 7 columns and 3 rows.
- The ember is 10 dots wide and 2 dots high. The small flame is 6 dots wide and 2 dots high. Both are one row.
- In the band, the wisp has the last 10 columns: 2 empty, the 7 of the drawing, and 1 empty at the edge.
- The wisp moves by whole columns. A step of one dot gives other cells, and these can break the rule below.

## Two colours in a cell

A cell has room for two colours: the character and its background. An empty dot takes the place of the background,
because the background of the terminal shows there. So a cell has two colours and no empty dot, or one colour with empty
dots. The code refuses a drawing that needs more, and the tests check every drawing.

## The dots

| Letter | Is |
| --- | --- |
| `A` | The body |
| `B` | The light part |
| `E` | An eye |
| `.` | Empty |

The calm wisp:

```
......AA......
....AAAAAA....
..AABBBBBBAA..
.AABEEBBEEBAA.
.AAAEEBBEEAAA.
...ABBBBBBA...
```

## Poses

- **Eyes:** two dots wide. Open is 2 dots high. Closed is the lower row only. Wide is 3 dots high.
- **Tip:** the two dots at the top. They can move one dot to the left or to the right.
- Each state has its own eyes or its own top, so that it is clear without the colours too.

| Pose | Eyes | Top | Body | Light part |
| --- | --- | --- | --- | --- |
| Calm | Open | A tip in the middle | `#2f8fe8` | `#8fd8ff` |
| Eyes closed | Closed | As calm | As calm | As calm |
| Eyes wide | Wide | As calm | As calm | As calm |
| Yellow | Wide | The tip leans to the right | `#e08a10` | `#ffd34d` |
| Red | Wide | Three low flames | `#d93636` | `#ff9a66` |
| Costly prompt | Wide | Three high flames | `#f76707` | `#ffe066` |
| Asleep | Closed | Flat | `#6a7390` | `#98a2bd` |
| Ember, for a limit that is reached | None | A heap of ash that glows | `#6a7390` | `#ff9a66` |
| Small flame, for an agent | None | A drop | `#2f8fe8` | `#8fd8ff` |

The eyes are `#1d1a2b` in every pose.

## Change or add a drawing

1. Change the dots in `plugins/runway/hooks/lib/wisp.ts`.
2. Make the picture again: `node scripts/wisp-picture.mjs`.
3. Put the measures and the colours in `EXPECTED` in `tests/wisp.test.ts`. For a new drawing, also put its name in
   `NAMES` in `tests/wisp-picture.test.mjs`.
4. Run `npm test`. It checks the size, the two colours, and that the picture is the same as the drawings.

Do not copy the art of another mod, a game or a brand. A change that the owner wants in a drawing is a new ticket.
