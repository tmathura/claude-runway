import test from "node:test";
import assert from "node:assert/strict";

import { backOf, cellsOf, drawings, elementOf, elements, eyes } from "../plugins/runway/hooks/lib/wisp";

const BODY = "#2f8fe8";
const LIGHT = "#8fd8ff";

interface Expected {
  size: [number, number];
  eyeHeight: number;
  top: [string, string];
  colours: [string, string];
}

const EXPECTED: Record<string, Expected> = {
  calm: { size: [14, 6], eyeHeight: 2, top: ["......AA......", "....AAAAAA...."], colours: ["#2f8fe8", "#8fd8ff"] },
  calmTipLeft: { size: [14, 6], eyeHeight: 2, top: [".....AA.......", "....AAAAAA...."], colours: ["#2f8fe8", "#8fd8ff"] },
  calmTipRight: { size: [14, 6], eyeHeight: 2, top: [".......AA.....", "....AAAAAA...."], colours: ["#2f8fe8", "#8fd8ff"] },
  eyesClosed: { size: [14, 6], eyeHeight: 1, top: ["......AA......", "....AAAAAA...."], colours: ["#2f8fe8", "#8fd8ff"] },
  eyesWide: { size: [14, 6], eyeHeight: 3, top: ["......AA......", "....AAAAAA...."], colours: ["#2f8fe8", "#8fd8ff"] },
  looksUp: { size: [14, 6], eyeHeight: 2, top: ["......AA......", "....AAAAAA...."], colours: ["#2f8fe8", "#8fd8ff"] },
  yellow: { size: [14, 6], eyeHeight: 3, top: ["........AA....", "....AAAAAAA..."], colours: ["#e08a10", "#ffd34d"] },
  red: { size: [14, 6], eyeHeight: 3, top: ["......AA......", "...A.AAAA.A..."], colours: ["#d93636", "#ff9a66"] },
  costlyPrompt: { size: [14, 6], eyeHeight: 3, top: ["...AA.AA.AA...", "...AAAAAAAA..."], colours: ["#f76707", "#ffe066"] },
  asleep: { size: [14, 6], eyeHeight: 1, top: ["..............", "....AAAAAA...."], colours: ["#6a7390", "#98a2bd"] },
  ember: { size: [10, 2], eyeHeight: 0, top: ["....BB....", ".AAABBAAA."], colours: ["#6a7390", "#ff9a66"] },
  smallFlame: { size: [6, 2], eyeHeight: 0, top: ["..AA..", "AABBAA"], colours: ["#2f8fe8", "#8fd8ff"] },
  dot: { size: [2, 2], eyeHeight: 0, top: ["AA", ".."], colours: ["#2f8fe8", "#8fd8ff"] },
  drop: { size: [2, 2], eyeHeight: 0, top: ["A.", "AA"], colours: ["#78c8ff", "#8fd8ff"] },
  z: { size: [4, 4], eyeHeight: 0, top: ["AAAA", "..AA"], colours: ["#6a7390", "#98a2bd"] }
};

// The dots of each character: top left, top right, bottom left, bottom right.
const SHAPES: Record<string, string> = {
  " ": "....",
  "▘": "#...",
  "▝": ".#..",
  "▀": "##..",
  "▖": "..#.",
  "▌": "#.#.",
  "▞": ".##.",
  "▛": "###.",
  "▗": "...#",
  "▚": "#..#",
  "▐": ".#.#",
  "▜": "##.#",
  "▄": "..##",
  "▙": "#.##",
  "▟": ".###",
  "█": "####"
};

function dotsOf(cells: ReturnType<typeof cellsOf>, body: string, light: string): string[] {
  const letters = new Map<string | undefined, string>([[undefined, "."], [body, "A"], [light, "B"], ["#1d1a2b", "E"]]);
  const letter = (colour: string | undefined) => letters.get(colour) ?? "?";

  return cells.flatMap((row) => {
    const filled = row.map(({ character, color, backgroundColor }) =>
      (SHAPES[character] ?? "????").replaceAll("#", letter(color)).replaceAll(".", letter(backgroundColor))
    );
    return [filled.map((dots) => dots.slice(0, 2)).join(""), filled.map((dots) => dots.slice(2)).join("")];
  });
}

test("each drawing is named here, with its measures and its colours", async (t) => {
  assert.deepEqual(Object.keys(drawings).sort(), Object.keys(EXPECTED).sort());
  assert.equal(eyes, "#1d1a2b");

  for (const [name, { rows, body, light }] of Object.entries(drawings)) {
    await t.test(name, () => {
      const expected = EXPECTED[name];
      assert.deepEqual([...new Set(rows.map((row) => row.length))], [expected?.size[0]]);
      assert.equal(rows.length, expected?.size[1]);
      assert.equal(rows.filter((row) => row.includes("E")).length, expected?.eyeHeight);
      assert.deepEqual(rows.slice(0, 2), expected?.top);
      assert.deepEqual([body, light], expected?.colours);
    });
  }
});

// Of each element: its colours, and the two top rows with the tip in the middle and in the two poses where it moves.
const ELEMENTS = {
  water: {
    colours: { body: "#2f8fe8", light: "#8fd8ff" },
    middle: ["......AA......", "....AAAAAA...."],
    left: [".....AA.......", "....AAAAAA...."],
    right: [".......AA.....", "....AAAAAA...."]
  },
  fire: {
    colours: { body: "#8b5cf6", light: "#d3c4ff" },
    middle: ["...AA....AA...", "...AAA..AAA..."],
    left: ["..AA....AA....", "...AAA..AAA..."],
    right: ["....AA....AA..", "...AAA..AAA..."]
  },
  earth: {
    colours: { body: "#2f9e44", light: "#8ce99a" },
    middle: ["......A.BBBB..", "......AAAA...."],
    left: ["..BBBB.A......", "....AAAA......"],
    right: ["......ABBBB...", "......AAAA...."]
  },
  air: {
    colours: { body: "#0f9fa8", light: "#b5f5ee" },
    middle: ["...AAAAA......", "...A..AAAA...."],
    left: ["..AAAAA.......", "...A..AAAA...."],
    right: ["....AAAAA.....", "...A..AAAA...."]
  }
};
const OPEN = ["..AABBBBBBAA..", ".AABEEBBEEBAA.", ".AAAEEBBEEAAA.", "...ABBBBBBA..."];
const CLOSED = ["..AABBBBBBAA..", ".AABBBBBBBBAA.", ".AAAEEBBEEAAA.", "...ABBBBBBA..."];
const WIDE = ["..AAEEBBEEAA..", ".AABEEBBEEBAA.", ".AAAEEBBEEAAA.", "...ABBBBBBA..."];
const UP = ["..AEEBBEEBAA..", ".AAEEBBEEBBAA.", ".AAABBBBBBAAA.", "...ABBBBBBA..."];

test("each element has its own tip and colours, and the rest is the same for all", async (t) => {
  assert.deepEqual(Object.keys(elements), Object.keys(ELEMENTS));

  for (const [name, { colours, middle, left, right }] of Object.entries(ELEMENTS)) {
    await t.test(name, () =>
      assert.deepEqual(elementOf(name), {
        calm: { rows: [...middle, ...OPEN], ...colours },
        calmTipLeft: { rows: [...left, ...OPEN], ...colours },
        calmTipRight: { rows: [...right, ...OPEN], ...colours },
        eyesClosed: { rows: [...middle, ...CLOSED], ...colours },
        eyesWide: { rows: [...middle, ...WIDE], ...colours },
        looksUp: { rows: [...middle, ...UP], ...colours },
        smallFlame: { rows: ["..AA..", "AABBAA"], ...colours },
        dot: { rows: ["AA", ".."], ...colours }
      })
    );
  }
});

test("a value that names no element gives nothing", () => {
  const texts = ["off", "smoke", "Water", "", "constructor", "toString", "__proto__"];
  for (const value of [...texts, undefined, null, true, 1, ["fire"]]) {
    assert.equal(elementOf(value), undefined, String(value));
  }
});

test("without the colours, no calm pose is like a pose of another element or like a state", () => {
  const shapeOf = ({ rows }: { rows: string[] }) => rows.join("\n").replaceAll("B", "A");
  const { yellow, red, costlyPrompt, asleep, ember } = drawings;
  const states = [yellow, red, costlyPrompt, asleep, ember].map(shapeOf);
  const all = Object.entries(elements).map(([name, { calm, calmTipLeft, calmTipRight, eyesClosed, eyesWide, looksUp }]) => ({
    name,
    shapes: [calm, calmTipLeft, calmTipRight, eyesClosed, eyesWide, looksUp].map(shapeOf)
  }));

  for (const { name, shapes } of all) {
    const others = all.filter((other) => other.name !== name).flatMap((other) => other.shapes);
    assert.equal(new Set(shapes).size, 6, name);
    assert.deepEqual(shapes.filter((shape) => [...others, ...states].includes(shape)), [], name);
  }
});

test("the characters and colours of each drawing hold all its dots", async (t) => {
  const poses = Object.entries(elements).flatMap(([element, all]) =>
    Object.entries(all).map(([name, drawing]) => [`${element} ${name}`, drawing] as const)
  );
  for (const [name, { rows, body, light }] of [...Object.entries(drawings), ...poses]) {
    await t.test(name, () => assert.deepEqual(dotsOf(cellsOf(rows, body, light), body, light), rows));
  }
});

test("each way to fill a cell keeps its dots, with an empty and with a coloured rest", () => {
  for (const shape of Object.values(SHAPES)) {
    for (const rest of [".", "B"]) {
      const dots = shape.replaceAll(".", rest).replaceAll("#", "A");
      const rows = [dots.slice(0, 2), dots.slice(2)];
      assert.deepEqual(dotsOf(cellsOf(rows, BODY, LIGHT), BODY, LIGHT), rows);
    }
  }
});

test("an empty cell is a space with no colour", () => {
  assert.deepEqual(cellsOf(["..", ".."], BODY, LIGHT), [[{ character: " " }]]);
});

test("a cell has a background only when it has a second colour", () => {
  assert.deepEqual(cellsOf(["A.AAAA", "AAAABB"], BODY, LIGHT), [
    [
      { character: "▙", color: BODY },
      { character: "█", color: BODY },
      { character: "▀", color: BODY, backgroundColor: LIGHT }
    ]
  ]);
});

test("a drawing that would lose a dot is refused, and the message names the place", async (t) => {
  const issue = [
    "......AA......",
    "....AAAAAA....",
    "..AABBBBBBAA..",
    ".AABEEBBEEBAA.",
    ".AABEEBBEEBAA.",
    "...ABBBBBBA..."
  ];
  const cases: [string, string[], RegExp][] = [
    ["the drawing of the issue", issue, /dots 3 and 4 of rows 5 and 6/],
    ["three colours in a cell", ["AAAB", "AAEA"], /dots 3 and 4 of rows 1 and 2/],
    ["two colours and an empty dot", ["AA", "AA", "AB", "A."], /dots 1 and 2 of rows 3 and 4/],
    ["a longer row", ["AA", "AAAA"], /row 2 has 4 dots/],
    ["a shorter row", ["AAAA", "AAAA", "AA", "AAAA"], /row 3 has 2 dots/],
    ["an odd number of dots in a row", ["AAA", "AAA"], /3 dots in a row/],
    ["an odd number of rows", ["AA", "AA", "AA"], /3 rows/],
    ["an unknown dot", ["AAAA", "AAXA"], /row 2, dot 3 is "X"/]
  ];

  for (const [name, rows, message] of cases) {
    await t.test(name, () => assert.throws(() => cellsOf(rows, BODY, LIGHT), { message }));
  }
});

test("the seven poses differ in shape, also without the colours", () => {
  const { calm, eyesClosed, eyesWide, yellow, red, costlyPrompt, asleep } = drawings;
  const poses = [calm, eyesClosed, eyesWide, yellow, red, costlyPrompt, asleep];
  const shapes = poses.map(({ rows }) => rows.join("\n").replaceAll("B", "A"));

  assert.equal(new Set(shapes).size, 7);
});

test("the tip moves one dot to each side, and the rest stands still", () => {
  const [tip = "", ...rest] = drawings.calm.rows;

  assert.deepEqual(drawings.calmTipLeft.rows, [`${tip.slice(1)}.`, ...rest]);
  assert.deepEqual(drawings.calmTipRight.rows, [`.${tip.slice(0, -1)}`, ...rest]);
});

test("the eyes that look up stand one row higher and one dot to the left", () => {
  const eyesOf = (rows: string[]) => rows.flatMap((row, y) => [...row].flatMap((dot, x) => (dot === "E" ? [[x, y]] : [])));

  assert.deepEqual(
    eyesOf(drawings.looksUp.rows),
    eyesOf(drawings.calm.rows).map(([x = 0, y = 0]) => [x - 1, y - 1])
  );
});

test("the wide eyes in the list of drawings are the ones of water", () => {
  assert.equal(drawings.eyesWide, elements.water.eyesWide);
});

test("the back of a drawing has its body in place of the eyes, and nothing else changes", () => {
  const all = [...Object.values(drawings), ...Object.values(elements).flatMap((element) => Object.values(element))];
  for (const drawing of all) {
    const back = backOf(drawing);
    assert.deepEqual(back, { ...drawing, rows: drawing.rows.map((row) => row.replaceAll("E", "A")) });
    assert.deepEqual(dotsOf(cellsOf(back.rows, back.body, back.light), back.body, back.light), back.rows);
  }
});
