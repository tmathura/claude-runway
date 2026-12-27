import test from "node:test";
import assert from "node:assert/strict";

import { COSTLY, RACE_FRAMES, actOf, raceScene } from "../plugins/runway/hooks/lib/acts";
import { gridOf, hasRoom, inOneLine, roomsOf, rowsOf, wayOf } from "../plugins/runway/hooks/lib/grid";
import type { Scene } from "../plugins/runway/hooks/lib/acts";
import type { GridRun } from "../plugins/runway/hooks/lib/grid";
import { arrange, width } from "../plugins/runway/hooks/lib/layout";
import type { Part, PartId, Tone } from "../plugins/runway/hooks/lib/view";
import { drawings } from "../plugins/runway/hooks/lib/wisp";

const BLUE = "#2f8fe8";
const LIGHT = "#8fd8ff";
const EYES = "#1d1a2b";
const WISP = ["  ▄█▄  ", "▗▛▀█▀▜▖", "▝▜▀█▀▛▘"] as const;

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

const textOf = (runs: GridRun[] = []) => runs.map((run) => run.text).join("");
const part = (text: string, id: PartId = "5h", tone: Tone = "calm"): Part => ({
  id,
  tone,
  runs: [{ text, style: "plain" }]
});
const drawnRows = (rows: Part[][], columns: number, scene: Scene) => gridOf(rows, columns, scene).map(textOf);

const IDS: PartId[] = ["5h", "7d", "context", "cache", "cost", "agents"];
const idsOf = (rows: Part[][]) => rows.map((row) => row.map(({ id }) => id));

test("each part has its fixed row, and a part that is missing leaves its row in its place", () => {
  assert.deepEqual(idsOf(rowsOf(IDS.map((id) => part(id, id)))), [["5h", "7d"], ["context", "cache"], ["cost", "agents"]]);
  assert.deepEqual(idsOf(rowsOf([part("a", "7d"), part("b", "agents")])), [["7d"], [], ["agents"]]);
  assert.deepEqual(rowsOf([]), [[], [], []]);
});

test("a part with a colour goes to the front of its own row, and the other rows stay", () => {
  for (const [id, y, order] of [
    ["7d", 0, ["7d", "5h"]],
    ["cache", 1, ["cache", "context"]],
    ["agents", 2, ["agents", "cost"]]
  ] as const) {
    for (const tone of ["warn", "alert"] as const) {
      const all = IDS.map((other) => part(other, other, other === id ? tone : "calm"));
      const expected: PartId[][] = [["5h", "7d"], ["context", "cache"], ["cost", "agents"]];
      expected[y] = [...order];
      assert.deepEqual(idsOf(rowsOf(all).map((row) => arrange(row))), expected, `${id} ${tone}`);
    }
  }
  const both = [part("a", "5h", "warn"), part("b", "7d", "alert")];
  assert.deepEqual(idsOf(rowsOf(both).map((row) => arrange(row))), [["7d", "5h"], [], []]);
});

test("the grid has three rows of the full width, with the texts at the left and the wisp in the last columns", () => {
  const rows = drawnRows(rowsOf(PARTS), 40, drawings.calm);

  assert.deepEqual(rows, [
    `${"5h ▰▱".padEnd(33)}${WISP[0]}`,
    `${" ".repeat(33)}${WISP[1]}`,
    `${"$1.50".padEnd(33)}${WISP[2]}`
  ]);
  assert.deepEqual(rows.map((row) => row.length), [40, 40, 40]);
});

test("each run has its look and its part", () => {
  assert.deepEqual(gridOf([[], PARTS, []], 40, drawings.calm)[1], [
    { text: "5h ", style: "label", part: 0 },
    { text: "▰▱", style: "good", part: 0 },
    { text: " │ ", style: "dim" },
    { text: "$1.50", style: "quiet", part: 1 },
    { text: " ".repeat(20) },
    { text: "▗", color: BLUE },
    { text: "▛", color: BLUE, backgroundColor: LIGHT },
    { text: "▀", color: LIGHT, backgroundColor: EYES },
    { text: "█", color: LIGHT },
    { text: "▀", color: LIGHT, backgroundColor: EYES },
    { text: "▜", color: BLUE, backgroundColor: LIGHT },
    { text: "▖", color: BLUE }
  ]);
});

test("cells with one look are one run, but not when they are of two parts", () => {
  const twice: Part = { ...part("ab"), runs: [{ text: "a", style: "dim" }, { text: "b", style: "dim" }] };
  const [top, middle] = gridOf([[], [twice, { ...twice, id: "7d" }], []], 40, drawings.calm);

  assert.deepEqual(top?.map((run) => run.text), [" ".repeat(35), "▄█▄", "  "]);
  assert.deepEqual(middle?.slice(0, 3), [
    { text: "ab", style: "dim", part: 0 },
    { text: " │ ", style: "dim" },
    { text: "ab", style: "dim", part: 1 }
  ]);
});

test("a dot of the wisp wins over the text in its cell, and the text next to it stays", () => {
  const letters = "abcdefghijklmnopqrst";

  assert.deepEqual(drawnRows([[], [part(letters)], []], 20, drawings.calm), [
    `${" ".repeat(13)}${WISP[0]}`,
    `abcdefghijklm${WISP[1]}`,
    `${" ".repeat(13)}${WISP[2]}`
  ]);

  // Two holes in the middle row of this drawing.
  const holes = { ...drawings.calm, rows: ["......", "......", "AA..AA", "AA..AA", "......", "......"] };
  const middle = gridOf([[], [part(letters)], []], 20, holes)[1];
  assert.deepEqual(middle, [
    { text: "abcdefghijklm", style: "plain", part: 0 },
    { text: "█", color: BLUE },
    { text: "o", style: "plain", part: 0 },
    { text: "█", color: BLUE },
    { text: "qrst", style: "plain", part: 0 }
  ]);
});

test("a text that is longer than the row does not make the row longer", () => {
  const long = [part("x".repeat(30))];
  const rows = drawnRows([long, long, long], 12, drawings.calm);

  assert.deepEqual(rows.map((row) => row.length), [12, 12, 12]);
});

test("a scene has its drawings in their places, and what is outside of the row is not drawn", () => {
  const beside = [
    { ...drawings.dot, x: -3, y: 0 },
    { ...drawings.smallFlame, x: -4, y: 2 },
    { ...drawings.dot, x: -40, y: 0 },
    { ...drawings.dot, x: 8, y: 0 }
  ];

  assert.deepEqual(drawnRows([[], [part("ab")], []], 20, { ...drawings.ember, x: 1, y: 2, beside }), [
    `${" ".repeat(10)}▀${" ".repeat(9)}`,
    `ab${" ".repeat(18)}`,
    `${" ".repeat(9)}▄▀▄  ▗▄█▄▖ `
  ]);
});

test("a small drawing with a cell on a text is left out as a whole, and the others stay", () => {
  const z = { ...drawings.z, x: -4, y: 0 };
  const dot = { ...drawings.dot, x: -2, y: 0 };
  const scene = { ...drawings.calm, beside: [z, dot] };
  const wispAt = (line: string, y: 0 | 1 | 2) => `${line.padEnd(33)}${WISP[y]}`;

  // The z is in columns 29 and 30 of two rows.
  const free = "x".repeat(29);
  assert.deepEqual(drawnRows([[part(free)], [part(free)], []], 40, scene), [
    wispAt(`${free}▀█▀`, 0),
    wispAt(`${free}█▄`, 1),
    wispAt("", 2)
  ]);
  for (const y of [0, 1]) {
    const rows: Part[][] = [[], [], []];
    rows[y] = [part("x".repeat(30))];
    const texts = rows.map((row) => row[0]?.runs[0]?.text ?? "");
    assert.deepEqual(
      drawnRows(rows, 40, scene),
      [wispAt(`${texts[0]!.padEnd(31)}▀`, 0), wispAt(texts[1]!, 1), wispAt("", 2)],
      `row ${y + 1}`
    );
  }
});

test("an empty space in a text and a separator are text too", () => {
  const scene = { ...drawings.calm, beside: [{ ...drawings.dot, x: -13, y: 0 }] };

  // The dot is in column 20.
  for (const row of [
    [part(`${"a".repeat(20)} b`)],
    [part("a".repeat(20)), part("b", "7d")],
    [part("a".repeat(18)), part("b", "7d")]
  ]) {
    const text = row.map((entry) => entry.runs[0]?.text).join(" │ ");
    assert.equal(drawnRows([row, [], []], 40, scene)[0], text.padEnd(33) + WISP[0]);
  }
  assert.equal(drawnRows([[part("a".repeat(20))], [], []], 40, scene)[0], `${"a".repeat(20)}▀`.padEnd(33) + WISP[0]);
});

test("only the race covers the text", () => {
  // Each text ends where the place of the wisp starts.
  const text = "x".repeat(50);
  const full = [[part(text)], [part(text)], [part(text)]];
  const states = ["reached", "asleep", "red", "yellow", "agents", "works", "calm"] as const;
  const scenes = [...COSTLY, ...states.flatMap((state) => [...actOf(state, 3).moves, actOf(state, 3).still])];

  for (const scene of scenes) {
    const rows = drawnRows(full, 60, scene);
    assert.deepEqual(rows.map((row) => row.slice(0, 50)), [text, text, text]);
    assert.deepEqual(rows.map((row) => row.length), [60, 60, 60]);
  }
  assert.ok(drawnRows(full, 60, raceScene(12, 50)).every((row) => row.slice(0, 50) !== text));
});

const RED: Part = { id: "context", tone: "alert", runs: [{ text: "r".repeat(12), style: "alert" }] };
const YELLOW: Part = { id: "7d", tone: "warn", runs: [{ text: "y".repeat(8), style: "warn" }] };

test("the way of the race ends at the last part with a colour, at the left edge or after 70 columns", () => {
  for (const [name, row, columns, way] of [
    ["the left edge", [part("a".repeat(30))], 50, 43],
    ["70 columns", [part("a".repeat(30))], 200, 70],
    ["a red part and its separator", [RED, part("a".repeat(30))], 60, 38],
    ["the last one of two parts", [RED, YELLOW, part("a".repeat(30))], 70, 37],
    ["a coloured part far away", [YELLOW, part("a".repeat(30))], 200, 70],
    ["only a coloured part", [RED], 40, 21],
    ["one free column beside a coloured part", [RED], 23, 4],
    ["no room", [RED], 22, 0]
  ] as const) {
    // The row can be each one of the three, beside an empty row and a row with only calm parts.
    const [own, empty, calm] = [[...row], [], [part("a".repeat(30))]];
    for (const rows of [[own, empty, calm], [calm, own, empty], [empty, calm, own]]) {
      assert.equal(wayOf(rows, columns), way, name);
    }
  }
});

test("of three rows with a colour, the longest one ends the way of the race", () => {
  const [short, long] = [[YELLOW, part("a")], [RED, part("a")]];
  for (const rows of [[long, short, short], [short, long, short], [short, short, long]]) {
    assert.equal(wayOf(rows, 60), 60 - 7 - 15);
  }
});

test("no frame of the race covers a part with a colour, and the text is whole after it", () => {
  const calm = "a".repeat(30);
  for (const coloured of [[], [RED], [YELLOW], [RED, YELLOW]]) {
    for (const y of [0, 1, 2]) {
      const rows = [0, 1, 2].map((index) => [...(index === y ? coloured : []), part(calm)]);
      const own = rows[y] ?? [];
      const texts = rows.map((row) => row.map((entry) => entry.runs[0]?.text).join(" │ "));
      const kept = coloured.map((entry) => entry.runs[0]?.text).join(" │ ");
      for (const columns of [width(own) + 10, width(own) + 14, 200]) {
        const covered = new Set<number>();
        for (let frame = 0; frame < RACE_FRAMES; frame += 1) {
          const lines = drawnRows(rows, columns, raceScene(frame, wayOf(rows, columns)));
          assert.equal(lines[y]?.slice(0, kept.length), kept, `${columns} columns, frame ${frame}`);
          lines.forEach((line, index) => {
            assert.equal(line.length, columns);
            if (!line.startsWith(texts[index] ?? "")) {
              covered.add(index);
            }
          });
        }
        // In a wide window the race turns before it is at a text.
        assert.equal(covered.size, columns === 200 ? 0 : 3);
        const after = drawnRows(rows, columns, drawings.calm);
        assert.deepEqual(after.map((line, index) => line.startsWith(texts[index] ?? "")), [true, true, true]);
      }
    }
  }
});

test("a row that no computer can hold is an error", () => {
  assert.throws(() => gridOf(rowsOf(PARTS), Number.MAX_SAFE_INTEGER, drawings.calm), RangeError);
});

// The columns at which the wisp stays, and at which it comes.
function expectLimit(parts: Part[], agents: number, stays: number, name = "") {
  for (const [columns, isShown, expected] of [
    [stays - 1, true, false],
    [stays, true, true],
    [stays + 3, false, false],
    [stays + 4, false, true],
    [0, true, false]
  ] as const) {
    assert.equal(hasRoom(parts, columns, 3, agents, isShown), expected, `${name} ${columns} columns`);
  }
}

test("the wisp stays with 10 free columns in each row, and comes with 14", () => {
  for (const [long, short, other] of [
    ["5h", "context", "cost"],
    ["7d", "cache", "agents"],
    ["context", "5h", "cost"],
    ["cache", "7d", "cost"],
    ["cost", "5h", "cache"]
  ] as const) {
    expectLimit([part("x".repeat(20), long), part("x", short), part("x", other)], 0, 30, long);
  }
  expectLimit(PARTS, 0, 15);
});

test("while agents run, their row has room for three flames at most, and the other rows do not need it", () => {
  for (const [agents, more] of [[0, 0], [1, 2], [2, 6], [3, 10], [4, 10], [50, 10]] as const) {
    expectLimit([part("x".repeat(20), "agents")], agents, 30 + more, `${agents} agents,`);
    expectLimit([part("x".repeat(31), "5h"), part("x", "agents")], agents, 41, `${agents} agents,`);
    assert.deepEqual(roomsOf(100, agents), [90, 90, 90 - more]);
  }
});

test("with one column between them, the text of the agents and the flames fit side by side", () => {
  for (const agents of [1, 2, 3, 4]) {
    const text = "x".repeat(20);
    const columns = 100 - (roomsOf(100, agents)[2] ?? 0) + text.length;
    const line = drawnRows([[], [], [part(text, "agents")]], columns, actOf("agents", agents).still)[2];
    assert.equal(line, `${text} ${"▄▀▄ ".repeat(Math.min(agents, 3))}${WISP[2]}`);
  }
});

test("the texts of a real session leave room for the wisp and three flames at 78 columns", () => {
  const all = [
    part("5h ▰▰▰▱▱▱▱▱ 37% 2h29m", "5h"),
    part("7d ▰▰▱▱▱▱▱▱ 30% 3d11h", "7d"),
    part("ctx 480k 48% ▁▃▅█ +20k", "context"),
    part("cache 59m", "cache"),
    part("≈ $42.08 (+$1.58 · +1.5% 5h)", "cost"),
    part("3 agents running · 12 total", "agents")
  ];

  expectLimit(all, 3, 78);
  // In one row the same texts needed more.
  assert.equal(width(arrange(all)) + 10, 153);
});

test("the wisp needs three rows", () => {
  for (const isShown of [true, false]) {
    assert.equal(hasRoom(PARTS, 100, 2, 0, isShown), false);
    assert.equal(hasRoom(PARTS, 100, 3, 0, isShown), true);
  }
});

test("a number of rows or columns that is not known is no room", () => {
  for (const unknown of [undefined, null, Number.NaN, Infinity, "100"]) {
    assert.equal(hasRoom(PARTS, unknown, 3, 0, true), false);
    assert.equal(hasRoom(PARTS, 100, unknown, 0, true), false);
  }
});

test("a figure that gets shorter and longer again moves the wisp once at most", () => {
  const texts = ["2h1m", "2h", "1h59m", "2h1m", "2h", "1h59m"];

  for (let columns = 1; columns <= 40; columns += 1) {
    let isShown = false;
    let changes = 0;
    for (const text of texts) {
      const next = hasRoom([part(text)], columns, 3, 0, isShown);
      changes += next === isShown ? 0 : 1;
      isShown = next;
    }
    assert.ok(changes <= 1, `${columns} columns`);
  }
});

test("an extra text never keeps the wisp away, and takes only room beside it", () => {
  const parts: Part[] = [{ ...part("abcd"), extra: { text: " extra", style: "dim" } }];

  assert.equal(hasRoom(parts, 14, 3, 0, true), true);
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
