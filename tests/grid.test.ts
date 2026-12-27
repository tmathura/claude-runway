import test from "node:test";
import assert from "node:assert/strict";

import { COSTLY, RACE_FRAMES, actOf, raceScene } from "../plugins/runway/hooks/lib/acts";
import { gridOf, hasRoom, inOneLine, wayOf } from "../plugins/runway/hooks/lib/grid";
import type { GridRun } from "../plugins/runway/hooks/lib/grid";
import { arrange, width } from "../plugins/runway/hooks/lib/layout";
import type { Part } from "../plugins/runway/hooks/lib/view";
import { drawings } from "../plugins/runway/hooks/lib/wisp";

const BLUE = "#2f8fe8";
const LIGHT = "#8fd8ff";
const EYES = "#1d1a2b";
const WISP = ["  ▄█▄  ", "▗▛▀█▀▜▖", "▝▜▀█▀▛▘"];

const PARTS: Part[] = [
  {
    id: "5h",
    tone: "calm",
    runs: [
      { text: "5h ", style: "label" },
      { text: "▰▱", style: "good" }
    ]
  },
  { id: "cost", tone: "calm", runs: [{ text: "$1.50", style: "quiet" }] }
];
const TEXT = "5h ▰▱ │ $1.50";

const textOf = (runs: GridRun[] = []) => runs.map((run) => run.text).join("");
const part = (text: string): Part => ({ id: "5h", tone: "calm", runs: [{ text, style: "plain" }] });

test("the grid has three rows of the full width, with the text at the left and the wisp at the right", () => {
  const rows = gridOf(PARTS, 40, drawings.calm).map(textOf);

  assert.deepEqual(rows, [
    `${" ".repeat(32)}${WISP[0]} `,
    `${TEXT.padEnd(32)}${WISP[1]} `,
    `${" ".repeat(32)}${WISP[2]} `
  ]);
  assert.deepEqual(rows.map((row) => row.length), [40, 40, 40]);
});

test("each run has its look and its part", () => {
  assert.deepEqual(gridOf(PARTS, 40, drawings.calm)[1], [
    { text: "5h ", style: "label", part: 0 },
    { text: "▰▱", style: "good", part: 0 },
    { text: " │ ", style: "dim" },
    { text: "$1.50", style: "quiet", part: 1 },
    { text: " ".repeat(19) },
    { text: "▗", color: BLUE },
    { text: "▛", color: BLUE, backgroundColor: LIGHT },
    { text: "▀", color: LIGHT, backgroundColor: EYES },
    { text: "█", color: LIGHT },
    { text: "▀", color: LIGHT, backgroundColor: EYES },
    { text: "▜", color: BLUE, backgroundColor: LIGHT },
    { text: "▖", color: BLUE },
    { text: " " }
  ]);
});

test("cells with one look are one run, but not when they are of two parts", () => {
  const twice: Part = { ...part("ab"), runs: [{ text: "a", style: "dim" }, { text: "b", style: "dim" }] };
  const [top, middle] = gridOf([twice, { ...twice, id: "7d" }], 40, drawings.calm);

  assert.deepEqual(top?.map((run) => run.text), [" ".repeat(34), "▄█▄", "   "]);
  assert.deepEqual(middle?.slice(0, 3), [
    { text: "ab", style: "dim", part: 0 },
    { text: " │ ", style: "dim" },
    { text: "ab", style: "dim", part: 1 }
  ]);
});

test("a dot of the wisp wins over the text in its cell, and the text next to it stays", () => {
  const letters = "abcdefghijklmnopqrst";

  assert.deepEqual(gridOf([part(letters)], 20, drawings.calm).map(textOf), [
    `${" ".repeat(12)}${WISP[0]} `,
    `abcdefghijkl${WISP[1]}t`,
    `${" ".repeat(12)}${WISP[2]} `
  ]);

  // Two holes in the middle row of this drawing.
  const holes = { ...drawings.calm, rows: ["......", "......", "AA..AA", "AA..AA", "......", "......"] };
  const middle = gridOf([part(letters)], 20, holes)[1];
  assert.deepEqual(middle, [
    { text: "abcdefghijkl", style: "plain", part: 0 },
    { text: "█", color: BLUE },
    { text: "n", style: "plain", part: 0 },
    { text: "█", color: BLUE },
    { text: "pqrst", style: "plain", part: 0 }
  ]);
});

test("a text that is longer than the row does not make the row longer", () => {
  const rows = gridOf([part("x".repeat(30))], 12, drawings.calm).map(textOf);

  assert.deepEqual(rows.map((row) => row.length), [12, 12, 12]);
});

test("a scene has its drawings in their places, and what is outside of the row is not drawn", () => {
  const beside = [
    { ...drawings.dot, x: -3, y: 0 },
    { ...drawings.smallFlame, x: -4, y: 2 },
    { ...drawings.dot, x: -40, y: 0 },
    { ...drawings.dot, x: 8, y: 0 }
  ];

  assert.deepEqual(gridOf([part("ab")], 20, { ...drawings.ember, x: 1, y: 2, beside }).map(textOf), [
    `${" ".repeat(9)}▀${" ".repeat(10)}`,
    `ab${" ".repeat(18)}`,
    `${" ".repeat(8)}▄▀▄  ▗▄█▄▖  `
  ]);
});

test("only the race covers the text", () => {
  // The text ends where the place of the wisp starts.
  const text = "x".repeat(50);
  const states = ["reached", "asleep", "red", "yellow", "agents", "works", "calm"] as const;
  const scenes = [...COSTLY, ...states.flatMap((state) => [...actOf(state, 3).moves, actOf(state, 3).still])];

  for (const scene of scenes) {
    const rows = gridOf([part(text)], 60, scene).map(textOf);
    assert.equal(rows[1]?.slice(0, 50), text);
    assert.deepEqual(rows.map((row) => row.length), [60, 60, 60]);
  }
  assert.notEqual(textOf(gridOf([part(text)], 60, raceScene(12, 50))[1]).slice(0, 50), text);
});

const RED: Part = { id: "context", tone: "alert", runs: [{ text: "r".repeat(12), style: "alert" }] };
const YELLOW: Part = { id: "7d", tone: "warn", runs: [{ text: "y".repeat(8), style: "warn" }] };

test("the way of the race ends at the last part with a colour, at the left edge or after 70 columns", () => {
  for (const [name, row, columns, way] of [
    ["the left edge", [part("a".repeat(30))], 50, 42],
    ["70 columns", [part("a".repeat(30))], 200, 70],
    ["a red part and its separator", [RED, part("a".repeat(30))], 60, 37],
    ["the last one of two parts", [RED, YELLOW, part("a".repeat(30))], 70, 36],
    ["a coloured part far away", [YELLOW, part("a".repeat(30))], 200, 70],
    ["only a coloured part", [RED], 40, 20],
    ["one free column beside a coloured part", [RED], 23, 3],
    ["no room", [RED], 22, 0]
  ] as const) {
    assert.equal(wayOf([...row], columns), way, name);
  }
});

test("no frame of the race covers a part with a colour, and the text is whole after it", () => {
  const calm = "a".repeat(30);
  for (const coloured of [[RED], [YELLOW], [RED, YELLOW]]) {
    const row = [...coloured, part(calm)];
    const kept = coloured.map((entry) => entry.runs[0]?.text).join(" │ ");
    for (const columns of [width(row) + 10, width(row) + 14, 200]) {
      let covered = 0;
      for (let frame = 0; frame < RACE_FRAMES; frame += 1) {
        const text = textOf(gridOf(row, columns, raceScene(frame, wayOf(row, columns)))[1]);
        assert.equal(text.slice(0, kept.length), kept, `${columns} columns, frame ${frame}`);
        assert.equal(text.length, columns);
        covered += text.includes(calm) ? 0 : 1;
      }
      assert.equal(covered > 0, columns < 200);
    }
  }
});

test("a row that no computer can hold is an error", () => {
  assert.throws(() => gridOf(PARTS, Number.MAX_SAFE_INTEGER, drawings.calm), RangeError);
});

test("the wisp stays with 10 free columns, and comes with 14", () => {
  const all = TEXT.length;

  for (const [columns, isShown, expected] of [
    [all + 9, true, false],
    [all + 10, true, true],
    [all + 13, false, false],
    [all + 14, false, true],
    [0, true, false]
  ] as const) {
    assert.equal(hasRoom(PARTS, columns, 3, isShown), expected, `${columns} columns`);
  }
});

test("the wisp needs three rows", () => {
  for (const isShown of [true, false]) {
    assert.equal(hasRoom(PARTS, 100, 2, isShown), false);
    assert.equal(hasRoom(PARTS, 100, 3, isShown), true);
  }
});

test("a number of rows or columns that is not known is no room", () => {
  for (const unknown of [undefined, null, Number.NaN, Infinity, "100"]) {
    assert.equal(hasRoom(PARTS, unknown, 3, true), false);
    assert.equal(hasRoom(PARTS, 100, unknown, true), false);
  }
});

test("a figure that gets shorter and longer again moves the wisp once at most", () => {
  const texts = ["2h1m", "2h", "1h59m", "2h1m", "2h", "1h59m"];

  for (let columns = 1; columns <= 40; columns += 1) {
    let isShown = false;
    let changes = 0;
    for (const text of texts) {
      const next = hasRoom([part(text)], columns, 3, isShown);
      changes += next === isShown ? 0 : 1;
      isShown = next;
    }
    assert.ok(changes <= 1, `${columns} columns`);
  }
});

test("an extra text never keeps the wisp away, and takes only room beside it", () => {
  const parts: Part[] = [{ ...part("abcd"), extra: { text: " extra", style: "dim" } }];

  assert.equal(hasRoom(parts, 14, 3, true), true);
  for (const [columns, text] of [[19, "abcd"], [20, "abcd extra"]] as const) {
    const row = arrange(parts, columns - 10);
    assert.equal(textOf(row[0]?.runs), text);
    assert.ok(width(row) <= columns - 10);
  }
});

test("the lines of a card are one line when it fits beside the wisp", () => {
  const card: Part = { ...part("a"), details: ["1234", "5678"] };

  assert.deepEqual(inOneLine([card, part("b")], 21), [{ ...card, details: ["1234 · 5678"] }, part("b")]);
  assert.deepEqual(inOneLine([card], 20), [card]);
});
