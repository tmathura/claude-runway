import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ANNOYED, COSTLY, actOf, jumpOf, raceScene, spinOf } from "../plugins/runway/hooks/lib/acts.ts";
import { gridOf, roomsOf, rowsOf } from "../plugins/runway/hooks/lib/grid.ts";
import { arrange, columnsOf, describe } from "../plugins/runway/hooks/lib/layout.ts";
import { EMPTY } from "../plugins/runway/hooks/lib/view.ts";
import { CHARACTERS, cellsOf, drawings, elements, eyes } from "../plugins/runway/hooks/lib/wisp.ts";

const DOCS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "docs");

// A terminal cell is about twice as high as it is wide, so a dot is too.
const DOT = { width: 6, height: 12 };
const TILE = { width: 130, height: 120 };
const COLUMNS = 4;
const NAME_LINE = 104;
const DRAWING_BOTTOM = 84;

// A scene has things up to 14 columns to the left of the wisp.
const SCENE = { width: 288, height: 120, columns: 3, left: 14, top: 12 };
const STATES = ["reached", "asleep", "red", "yellow", "agents", "works", "calm"];

const DARK = "#0c0c0c";
const LIGHT = "#ffffff";

const CELL = { width: 2 * DOT.width, height: 2 * DOT.height };
const BAND = { columns: 90, margin: 24, baseline: 18 };
const BAND_SIZE = { width: BAND.columns * CELL.width + 2 * BAND.margin, height: 3 * CELL.height + 2 * BAND.margin };
// The band takes these colours from the theme. The key is the colour of the plain text.
const STYLES = {
  [LIGHT]: { dim: "#999999", label: "#b1b9f9", quiet: "#af87ff", good: "#4eba65" },
  [DARK]: { dim: "#666666", label: "#5769f7", quiet: "#8700ff", good: "#2c7a39" }
};

const MINUTE = 60_000;
const NOW = Date.parse("2026-11-13T10:00:00Z");
const inMinutes = (minutes) => new Date(NOW + minutes * MINUTE).toISOString();
// Made-up figures.
const VIEW = {
  ...EMPTY,
  limits: [
    { kind: "five_hour", percentUsed: 37, resetsAt: inMinutes(149) },
    { kind: "seven_day", percentUsed: 30, resetsAt: inMinutes(83 * 60) }
  ],
  context: { tokens: 480_000, window: 1_000_000 },
  history: [433_000, 447_000, 460_000, 480_000],
  cache: { at: NOW - MINUTE, read: 9500, written: 300, fresh: 200, model: null },
  usd: 42.08,
  last: { usd: 1.58, fiveHourPoints: 1.5 },
  agents: { running: 3, total: 12 }
};

function drawingPaths({ rows, body, light }) {
  // Only for its check: a drawing that the terminal cannot show must not get a picture.
  cellsOf(rows, body, light);

  return Object.entries({ A: body, B: light, E: eyes }).flatMap(([dot, colour]) => {
    const runs = rows.flatMap((row, y) =>
      [...row.matchAll(new RegExp(`${dot}+`, "g"))].map(({ 0: run, index }) => {
        const width = run.length * DOT.width;
        return `M${index * DOT.width} ${y * DOT.height}h${width}v${DOT.height}h-${width}z`;
      })
    );
    return runs.length > 0 ? [`<path fill="${colour}" d="${runs.join("")}"/>`] : [];
  });
}

function tile([name, drawing], index, top, textColour, columns) {
  const width = drawing.rows[0].length * DOT.width;
  const x = (index % columns) * TILE.width + (TILE.width - width) / 2;
  const y = top + Math.floor(index / columns) * TILE.height;
  const drawingTop = DRAWING_BOTTOM - drawing.rows.length * DOT.height;
  const words = name.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);

  return [
    `<g transform="translate(${x} ${y + drawingTop})">`,
    ...drawingPaths(drawing),
    `<text x="${width / 2}" y="${NAME_LINE - drawingTop}" fill="${textColour}">${words}</text>`,
    "</g>"
  ];
}

function sceneTile([name, scene], index, top, textColour) {
  const x = (index % SCENE.columns) * SCENE.width;
  const y = top + Math.floor(index / SCENE.columns) * SCENE.height;
  // A cell has 2 x 2 dots.
  const placed = [...(scene.beside ?? []), scene].flatMap((drawing) => {
    const left = (SCENE.left + 1 + (drawing.x ?? 0)) * 2 * DOT.width;
    const down = SCENE.top + (drawing.y ?? 0) * 2 * DOT.height;
    return [`<g transform="translate(${left} ${down})">`, ...drawingPaths(drawing), "</g>"];
  });

  return [
    `<g transform="translate(${x} ${y})">`,
    ...placed,
    `<text x="${SCENE.width / 2}" y="${NAME_LINE}" fill="${textColour}">${name}</text>`,
    "</g>"
  ];
}

function bandRun({ text, style, color, backgroundColor }, column, y, textColour) {
  const x = column * CELL.width;
  if (color) {
    return [...text].flatMap((character, i) =>
      [color, backgroundColor].flatMap((colour, isBack) => {
        // The place of a character is the sum of its dots, and the background has the other ones.
        const place = CHARACTERS.indexOf(character) ^ (isBack ? 15 : 0);
        const dots = [0, 1, 2, 3]
          .filter((dot) => place & (2 ** dot))
          .map((dot) => {
            const left = x + i * CELL.width + (dot % 2) * DOT.width;
            const top = y * CELL.height + Math.floor(dot / 2) * DOT.height;
            return `M${left} ${top}h${DOT.width}v${DOT.height}h-${DOT.width}z`;
          });
        return colour && dots.length > 0 ? [`<path fill="${colour}" d="${dots.join("")}"/>`] : [];
      })
    );
  }
  // The length keeps each text in its columns, in every font.
  const place = `x="${x}" y="${y * CELL.height + BAND.baseline}" textLength="${columnsOf(text) * CELL.width}"`;
  const fill = STYLES[textColour][style] ?? textColour;
  return style
    ? [`<text ${place} lengthAdjust="spacingAndGlyphs" xml:space="preserve" fill="${fill}">${text}</text>`]
    : [];
}

function bandTile(grid, _index, top, textColour) {
  return [
    `<g transform="translate(${BAND.margin} ${top + BAND.margin})" font-family="monospace" font-size="20" text-anchor="start">`,
    ...grid.flatMap((runs, y) => {
      let column = 0;
      return runs.flatMap((run) => {
        const start = column;
        column += columnsOf(run.text);
        return bandRun(run, start, y, textColour);
      });
    }),
    "</g>"
  ];
}

export function bandPicture() {
  const { running } = VIEW.agents;
  const facts = { now: NOW, model: null, isWorking: false, burn: null, isDim: false, drains: [], frame: 0 };
  const rooms = roomsOf(BAND.columns, running);
  const rows = rowsOf(describe(VIEW, facts)).map((row, y) => arrange(row, rooms[y]));
  const grid = gridOf(rows, BAND.columns, actOf("agents", running).still);
  const title = "The band with the wisp and three agents, on a dark and on a light background";
  return svgOf(title, [grid], 1, BAND_SIZE, bandTile);
}

export function picture() {
  const title = "The drawings of the wisp, on a dark and on a light background";
  return svgOf(title, Object.entries(drawings), COLUMNS, TILE, tile);
}

export function statesPicture() {
  const scenes = [
    ...STATES.map((state) => [state, actOf(state, 3).still]),
    ["costly prompt", COSTLY.at(-1)],
    // On its way back, with the whole trail.
    ["race", raceScene(20, 14)],
    ["jump", jumpOf(drawings.calm).find(({ y }) => y === 0)],
    // The back of the wisp.
    ["spin", spinOf(drawings.calm)[0]],
    ["annoyed", ANNOYED[0]]
  ];
  const title = "The wisp in each state and in each event, on a dark and on a light background";
  return svgOf(title, scenes, SCENE.columns, SCENE, sceneTile);
}

export function elementsPicture() {
  const rows = Object.entries(elements).map(([name, poses]) => {
    const [left, right] = name === "earth" ? ["leaf left", "leaf close"] : ["tip left", "tip right"];
    return [
      [name, poses.calm],
      [left, poses.calmTipLeft],
      [right, poses.calmTipRight],
      ["eyes closed", poses.eyesClosed],
      ["eyes wide", poses.eyesWide],
      ["looks up", poses.looksUp],
      ["small flame", poses.smallFlame],
      ["dot", poses.dot]
    ];
  });
  const title = "The four wisps in each calm pose, on a dark and on a light background";
  return svgOf(title, rows.flat(), rows[0].length, TILE, tile);
}

function svgOf(title, all, columns, size, tileOf) {
  const width = columns * size.width;
  const height = Math.ceil(all.length / columns) * size.height;
  const panel = (top, background, textColour) => [
    `<rect y="${top}" width="${width}" height="${height}" fill="${background}"/>`,
    ...all.flatMap((entry, index) => tileOf(entry, index, top, textColour, columns))
  ];

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height * 2}" width="${width}" height="${height * 2}"` +
      ' role="img" shape-rendering="crispEdges" font-family="sans-serif" font-size="14" text-anchor="middle">',
    `<title>${title}</title>`,
    ...panel(0, DARK, LIGHT),
    ...panel(height, LIGHT, DARK),
    "</svg>",
    ""
  ].join("\n");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.join(DOCS, "wisp.svg"), picture());
  fs.writeFileSync(path.join(DOCS, "wisp-states.svg"), statesPicture());
  fs.writeFileSync(path.join(DOCS, "wisps.svg"), elementsPicture());
  fs.writeFileSync(path.join(DOCS, "wisp-band.svg"), bandPicture());
}
