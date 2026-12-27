import { FLAMES } from "./acts";
import type { Scene } from "./acts";
import { isNumber } from "./format";
import { SEPARATOR, columnsOf, width } from "./layout";
import type { Part, PartId, Style } from "./view";
import { cellsOf } from "./wisp";
import type { Cell, Drawing } from "./wisp";

export const WISP_COLUMNS = 10;
const EMPTY_BEFORE = 3;
const ROWS: PartId[][] = [["5h", "7d"], ["context", "cache"], ["cost", "agents"]];
const AGENTS_ROW = 2;
// A time that goes from "2h1m" to "2h" and then to "1h59m" must not move the wisp each time.
const MORE_TO_COME = 4;
// A longer way looks like jumps.
const MAX_WAY = 70;

// Only a text has a style. The part is its index in its row, and a separator has none.
type GridCell = Cell & { style?: Style; part?: number };
export type GridRun = Omit<GridCell, "character"> & { text: string };

export function rowsOf(parts: Part[]): Part[][] {
  return ROWS.map((ids) => parts.filter((part) => ids.includes(part.id)));
}

// How many columns the text of each row can use. The flames keep their columns also while another state
// hides them, so that the wisp does not come and go with a colour.
export function roomsOf(columns: number, agents: number): number[] {
  const room = columns - WISP_COLUMNS;
  const flames = Math.min(...FLAMES.slice(0, agents));
  return ROWS.map((_, y) => (y === AGENTS_ROW ? Math.min(room, startOfWisp(columns) + flames - 1) : room));
}

export function hasRoom(
  parts: Part[],
  columns: unknown,
  maxRows: unknown,
  agents: number,
  isShown: boolean
): boolean {
  if (!isNumber(columns) || !isNumber(maxRows)) {
    return false;
  }
  const rooms = roomsOf(columns - (isShown ? 0 : MORE_TO_COME), agents);
  return maxRows >= ROWS.length && rowsOf(parts).every((row, y) => width(row) <= (rooms[y] ?? 0));
}

// How many columns the race can go to the left. The parts with a colour are the first ones in each row.
export function wayOf(rows: Part[][], columns: number): number {
  const ends = rows.map((row) => {
    const kept = row.filter((part) => part.tone !== "calm");
    const isLast = kept.length === row.length;
    return kept.length === 0 ? 0 : width(kept) + (isLast ? 0 : columnsOf(SEPARATOR));
  });
  const way = Math.min(MAX_WAY, startOfWisp(columns) - Math.max(...ends));
  // The empty columns beside the wisp are too few for a race.
  return way > EMPTY_BEFORE ? way : 0;
}

export function gridOf(rows: Part[][], columns: number, scene: Scene): GridRun[][] {
  const texts = rows.map((parts) =>
    parts.flatMap((part, index) => [
      ...(index > 0 ? lettersOf(SEPARATOR, { style: "dim" }) : []),
      ...part.runs.flatMap((run) => lettersOf(run.text, { style: run.style, part: index }))
    ])
  );
  const start = startOfWisp(columns);
  // Half a drawing looks like an error, so a drawing that would cover a text is left out whole.
  const beside = (scene.beside ?? [])
    .map((drawing) => dotsOf(drawing, start))
    .filter((dots) => scene.coversText || dots.every(({ column, y }) => column >= (texts[y]?.length ?? 0)));
  const dots = [...beside, dotsOf(scene, start)].flat();

  return texts.map((text, y) => {
    const row = new Array<GridCell>(columns).fill({ character: " " });
    text.slice(0, columns).forEach((cell, x) => (row[x] = cell));
    for (const dot of dots) {
      if (dot.y === y && dot.column >= 0 && dot.column < columns) {
        row[dot.column] = dot.cell;
      }
    }
    return groupsOf(row, isAlike).map((group) => {
      const [{ character, ...look }] = group;
      return { text: group.map((cell) => cell.character).join(""), ...look };
    });
  });
}

// Puts the items that are next to each other and belong together in one group.
export function groupsOf<T>(items: T[], isTogether: (a: T, b: T) => boolean): [T, ...T[]][] {
  const groups: [T, ...T[]][] = [];
  for (const item of items) {
    const last = groups.at(-1);
    if (last && isTogether(last[0], item)) {
      last.push(item);
    } else {
      groups.push([item]);
    }
  }
  return groups;
}

// Below the second row the band has one row only, so a card with more lines would show only its first one there.
export function inOneLine(parts: Part[], columns: number): Part[] {
  return parts.map((part) => {
    const line = part.details?.join(" · ");
    return line && columnsOf(line) <= columns - WISP_COLUMNS ? { ...part, details: [line] } : part;
  });
}

function startOfWisp(columns: number): number {
  return columns - WISP_COLUMNS + EMPTY_BEFORE;
}

// The cells of a drawing that have a colour, at their places in the band.
function dotsOf({ rows, body, light, x = 0, y = 0 }: Drawing & { x?: number; y?: number }, start: number) {
  return cellsOf(rows, body, light).flatMap((line, j) =>
    line.flatMap((cell, i) => (cell.color ? [{ cell, column: start + x + i, y: y + j }] : []))
  );
}

function lettersOf(text: string, look: Omit<GridCell, "character">): GridCell[] {
  return [...text].map((character) => ({ character, ...look }));
}

function isAlike(a: GridCell, b: GridCell): boolean {
  return (["style", "part", "color", "backgroundColor"] as const).every((key) => a[key] === b[key]);
}
