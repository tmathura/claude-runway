export interface Cell {
  character: string;
  color?: string;
  backgroundColor?: string;
}

export interface Drawing {
  rows: string[];
  body: string;
  light: string;
}

// The place of a character is the sum of its dots: 1 top left, 2 top right, 4 bottom left, 8 bottom right.
export const CHARACTERS = " ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█";

export const eyes = "#1d1a2b";

const blue = { body: "#2f8fe8", light: "#8fd8ff" };

// The lower four rows of a wisp. A is the body, B the light part, E an eye and . is empty.
const foot = [".AAAEEBBEEAAA.", "...ABBBBBBA..."];
const closed = ["..AABBBBBBAA..", ".AABBBBBBBBAA.", ...foot];
const open = ["..AABBBBBBAA..", ".AABEEBBEEBAA.", ...foot];
const wide = ["..AAEEBBEEAA..", ".AABEEBBEEBAA.", ...foot];
const up = ["..AEEBBEEBAA..", ".AAEEBBEEBBAA.", ".AAABBBBBBAAA.", "...ABBBBBBA..."];

export type Element = ReturnType<typeof elementFrom>;

// The three tips are the one in the middle and the two poses in which it moves.
export const elements = {
  water: elementFrom(
    blue,
    ["......AA......", "....AAAAAA...."],
    [".....AA.......", "....AAAAAA...."],
    [".......AA.....", "....AAAAAA...."]
  ),
  fire: elementFrom(
    { body: "#8b5cf6", light: "#d3c4ff" },
    ["...AA....AA...", "...AAA..AAA..."],
    ["..AA....AA....", "...AAA..AAA..."],
    ["....AA....AA..", "...AAA..AAA..."]
  ),
  // One dot to a side would need two colours and an empty dot in one cell, so the leaf turns and comes closer.
  earth: elementFrom(
    { body: "#2f9e44", light: "#8ce99a" },
    ["......A.BBBB..", "......AAAA...."],
    ["..BBBB.A......", "....AAAA......"],
    ["......ABBBB...", "......AAAA...."]
  ),
  air: elementFrom(
    { body: "#0f9fa8", light: "#b5f5ee" },
    ["...AAAAA......", "...A..AAAA...."],
    ["..AAAAA.......", "...A..AAAA...."],
    ["....AAAAA.....", "...A..AAAA...."]
  )
};

const { calm, calmTipLeft, calmTipRight, eyesClosed, eyesWide, looksUp, smallFlame, dot } = elements.water;

export const drawings = {
  calm,
  calmTipLeft,
  calmTipRight,
  eyesClosed,
  eyesWide,
  looksUp,
  yellow: { rows: ["........AA....", "....AAAAAAA...", ...wide], body: "#e08a10", light: "#ffd34d" },
  red: { rows: ["......AA......", "...A.AAAA.A...", ...wide], body: "#d93636", light: "#ff9a66" },
  costlyPrompt: { rows: ["...AA.AA.AA...", "...AAAAAAAA...", ...wide], body: "#f76707", light: "#ffe066" },
  asleep: { rows: ["..............", "....AAAAAA....", ...closed], body: "#6a7390", light: "#98a2bd" },
  ember: { rows: ["....BB....", ".AAABBAAA."], body: "#6a7390", light: "#ff9a66" },
  smallFlame,
  dot,
  drop: { rows: ["A.", "AA"], ...blue, body: "#78c8ff" },
  z: { rows: ["AAAA", "..AA", "AA..", "AAAA"], body: "#6a7390", light: "#98a2bd" }
};

export function elementOf(value: unknown): Element | undefined {
  const isName = typeof value === "string" && Object.hasOwn(elements, value);
  return isName ? elements[value as keyof typeof elements] : undefined;
}

export function backOf(drawing: Drawing): Drawing {
  return { ...drawing, rows: drawing.rows.map((row) => row.replaceAll("E", "A")) };
}

function elementFrom(colours: { body: string; light: string }, tip: string[], tipLeft: string[], tipRight: string[]) {
  return {
    calm: { rows: [...tip, ...open], ...colours },
    calmTipLeft: { rows: [...tipLeft, ...open], ...colours },
    calmTipRight: { rows: [...tipRight, ...open], ...colours },
    eyesClosed: { rows: [...tip, ...closed], ...colours },
    eyesWide: { rows: [...tip, ...wide], ...colours },
    looksUp: { rows: [...tip, ...up], ...colours },
    smallFlame: { rows: ["..AA..", "AABBAA"], ...colours },
    dot: { rows: ["AA", ".."], ...colours }
  };
}

export function cellsOf(rows: string[], body: string, light: string): Cell[][] {
  const width = rows[0]?.length ?? 0;

  rows.forEach((row, y) => {
    if (row.length !== width) {
      throw new Error(`row ${y + 1} has ${row.length} dots, and row 1 has ${width}`);
    }
    const unknown = row.search(/[^ABE.]/);
    if (unknown >= 0) {
      throw new Error(`row ${y + 1}, dot ${unknown + 1} is "${row.charAt(unknown)}", and not A, B, E or .`);
    }
  });
  if (width % 2 || rows.length % 2) {
    throw new Error(`${width} dots in a row and ${rows.length} rows: both must be even`);
  }

  const colours: Record<string, string> = { A: body, B: light, E: eyes };

  return Array.from({ length: rows.length / 2 }, (_, row) =>
    Array.from({ length: width / 2 }, (_, column) => {
      const [x, y] = [column * 2, row * 2];
      const dots = [...rows.slice(y, y + 2).map((line) => line.slice(x, x + 2)).join("")];
      const [front, back, ...more] = new Set(dots.filter((dot) => dot !== "."));

      if (more.length > 0 || (back && dots.includes("."))) {
        throw new Error(
          `the cell at dots ${x + 1} and ${x + 2} of rows ${y + 1} and ${y + 2} has too many colours: ` +
            "it can show two, or one next to an empty dot"
        );
      }
      if (!front) {
        return { character: " " };
      }
      const place = dots.reduce((sum, dot, i) => (dot === front ? sum + 2 ** i : sum), 0);
      return {
        character: CHARACTERS.charAt(place),
        color: colours[front],
        ...(back && { backgroundColor: colours[back] })
      };
    })
  );
}
