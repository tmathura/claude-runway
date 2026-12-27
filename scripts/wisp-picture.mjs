import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { COSTLY, actOf, raceScene } from "../plugins/runway/hooks/lib/acts.ts";
import { cellsOf, drawings, elements, eyes } from "../plugins/runway/hooks/lib/wisp.ts";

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

export function picture() {
  const title = "The drawings of the wisp, on a dark and on a light background";
  return svgOf(title, Object.entries(drawings), COLUMNS, TILE, tile);
}

export function statesPicture() {
  const scenes = [
    ...STATES.map((state) => [state, actOf(state, 3).still]),
    ["costly prompt", COSTLY.at(-1)],
    // On its way back, with the whole trail.
    ["race", raceScene(20, 14)]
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
}
