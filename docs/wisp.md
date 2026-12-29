# The wisp: drawing standard

The wisp is a small flame with two eyes. There are four: water, fire, earth and air. This page says how to draw them.
The rules for its place, its motion and what it may read are in "The wisp" in the
[constitution](../.specify/memory/constitution.md), and the reasons are in decision records
[0021](decisions/0021-a-wisp-in-the-band.md) and [0024](decisions/0024-spread-the-parts-over-three-rows.md).

![Every drawing of the wisp, on a dark and on a light background](wisp.svg)

The drawings are in `plugins/runway/hooks/lib/wisp.ts`, as rows of dots. The pictures on this page are made from them.
The picture above has the water wisp in its calm poses, its small flame and its dot, and the drawings that are the same
for all four.

![The four wisps in each calm pose, on a dark and on a light background](wisps.svg)

![The wisp in each state and in each event, on a dark and on a light background](wisp-states.svg)

![The band with the wisp and three agents that run, on a dark and on a light background](wisp-band.svg)

This is what the wisp shows, here with the water wisp. When it shows each state is in "The wisp" in the
[README of the mod](../plugins/runway/README.md#the-wisp). The scenes are in `plugins/runway/hooks/lib/acts.ts`: a scene
is a drawing, its place, and the small drawings beside it.

## Size and characters

- A drawing is made of dots. One cell of the terminal has 2 x 2 dots, drawn with one of the characters
  `▘▝▀▖▌▞▛▗▚▐▜▄▙▟█`. A cell is about twice as high as it is wide, and so is a dot.
- The wisp is 14 dots wide and 6 dots high: 7 columns and 3 rows.
- The ember is 10 dots wide and 2 dots high. The small flame is 6 dots wide and 2 dots high. The dot and the drop are 2
  dots wide and 2 dots high. They are all one row. The `z` is 4 dots wide and 4 dots high: 2 rows.
- In the band, the wisp has the last 10 columns: 3 empty, and the 7 of the drawing.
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

The calm water wisp:

```
......AA......
....AAAAAA....
..AABBBBBBAA..
.AABEEBBEEBAA.
.AAAEEBBEEAAA.
...ABBBBBBA...
```

## The four wisps

The four differ only in the two top rows and in the two colours of the calm poses, the small flame of an agent and the
three dots of a running turn. The four rows below are the same, so the eyes never move when a person picks another wisp.

| Wisp | Tip | Body | Light part |
| --- | --- | --- | --- |
| Water | One, in the middle | `#2f8fe8` | `#8fd8ff` |
| Fire | Two, apart | `#8b5cf6` | `#d3c4ff` |
| Earth | A leaf on a stalk, in the light colour | `#2f9e44` | `#8ce99a` |
| Air | A curl to the left | `#0f9fa8` | `#b5f5ee` |

The calm colours must not look like yellow, red, orange or grey, because these show a state. Without colour, no calm
pose may look the same as a pose of another wisp or as the drawing of a state.

## Poses

- **Eyes:** two dots wide. Open is 2 dots high. Closed is the lower row only. Wide is 3 dots high.
- **Tip:** the top row of water, fire and air can move one dot to the left or to the right. The leaf of earth turns to
  the left, or comes close to its stalk, because a move by one dot breaks the rule of two colours in a cell.
- Each state has its own eyes or its own top, so that it is clear without the colours too.

| Pose | Eyes | Top | Body | Light part |
| --- | --- | --- | --- | --- |
| Calm | Open | The tip of the wisp | Of the wisp | Of the wisp |
| Eyes closed | Closed | As calm | As calm | As calm |
| Eyes wide, while the pointer is on the calm wisp | Wide | As calm | As calm | As calm |
| Back, in the spin | None: the body is in their place | As the state | As the state | As the state |
| Looks up | Open, one row higher and one dot to the left | As calm | As calm | As calm |
| Yellow | Wide | The tip leans to the right | `#e08a10` | `#ffd34d` |
| Red | Wide | A tall flame between two small ones | `#d93636` | `#ff9a66` |
| Costly prompt | Wide | Three high flames | `#f76707` | `#ffe066` |
| Asleep | Closed | Flat | `#6a7390` | `#98a2bd` |
| Ember, for a limit that is reached | None | A heap of ash that glows | `#6a7390` | `#ff9a66` |
| Small flame, for an agent and for the jump | None | A drop | Of the wisp | Of the wisp |

The eyes are `#1d1a2b` in every pose.

| Beside the wisp | Is | Colour |
| --- | --- | --- |
| Dot | The three dots of a running turn | The body of the wisp |
| Dot | A spark of a costly prompt | `#f76707` or `#ffe066` |
| Dot | The trail of the race | `#ff8f8a`, `#ffc832`, `#5dcaa5` and `#c9a0ff` |
| Drop | The sweat of the yellow wisp | `#78c8ff` |
| `z` | The sleep of the grey wisp | `#6a7390` |

## Scenes

- Only the race may cover text. In every other scene, a small drawing that would cover text is left out as a whole. The
  band keeps room for the flames of the agents only.
- The jump: the wisp becomes its small flame, which goes up and down in the three rows. The wisp itself fills all three, so
  its tip would be cut off. The small flame has the colours of the state.
- The spin: the back and the front in turn.
- The annoyed wisp: the red one, with its shake.
- A trick and the annoyed wisp stay in the 10 columns, with nothing beside them. Under the pointer, the button shows the
  last 9 columns, because Claude Code keeps one for its bar.
- A frame takes 150 milliseconds. A move has 13 frames at most, and the race has 26.

## Change or add a drawing

1. Change the dots in `plugins/runway/hooks/lib/wisp.ts`, or the scene in `plugins/runway/hooks/lib/acts.ts`.
2. Make the pictures again: `node --import ./tests/resolve-ts.mjs scripts/wisp-picture.mjs`.
3. Put the measures and the colours in `EXPECTED` in `tests/wisp.test.ts`. For a new drawing, also put its name in
   `NAMES` in `tests/wisp-picture.test.mjs`. A tip or a colour of one of the four is in `ELEMENTS`, in
   `tests/wisp.test.ts` and in `plugins/runway/tests/runway.test.ts`.
4. Run `npm test`. It checks the size, the two colours, and that the pictures are the same as the
   drawings. The scenes have their tests in `tests/acts.test.ts`.

Do not copy the art of another mod, a game or a brand. A change that the owner wants in a drawing is a new ticket.
