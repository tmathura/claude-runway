import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { cellsOf, drawings, eyes } from "../plugins/runway/hooks/lib/wisp.ts";

const FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "docs", "wisp.svg");

// A terminal cell is about twice as high as it is wide, so a dot is too.
const DOT = { width: 6, height: 12 };
const TILE = { width: 130, height: 120 };
const COLUMNS = 4;
const NAME_LINE = 104;
const DRAWING_BOTTOM = 84;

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

function tile([name, drawing], index, top, textColour) {
  const width = drawing.rows[0].length * DOT.width;
  const x = (index % COLUMNS) * TILE.width + (TILE.width - width) / 2;
  const y = top + Math.floor(index / COLUMNS) * TILE.height;
  const drawingTop = DRAWING_BOTTOM - drawing.rows.length * DOT.height;
  const words = name.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);

  return [
    `<g transform="translate(${x} ${y + drawingTop})">`,
    ...drawingPaths(drawing),
    `<text x="${width / 2}" y="${NAME_LINE - drawingTop}" fill="${textColour}">${words}</text>`,
    "</g>"
  ];
}

export function picture() {
  const all = Object.entries(drawings);
  const width = COLUMNS * TILE.width;
  const height = Math.ceil(all.length / COLUMNS) * TILE.height;
  const panel = (top, background, textColour) => [
    `<rect y="${top}" width="${width}" height="${height}" fill="${background}"/>`,
    ...all.flatMap((entry, index) => tile(entry, index, top, textColour))
  ];

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height * 2}" width="${width}" height="${height * 2}"` +
      ' role="img" shape-rendering="crispEdges" font-family="sans-serif" font-size="14" text-anchor="middle">',
    "<title>The drawings of the wisp, on a dark and on a light background</title>",
    ...panel(0, DARK, LIGHT),
    ...panel(height, LIGHT, DARK),
    "</svg>",
    ""
  ].join("\n");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(FILE, picture());
}
