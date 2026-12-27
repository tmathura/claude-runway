import { isNumber } from "./format";
import { SEPARATOR, columnsOf, width } from "./layout";
import type { Part, Style } from "./view";
import { cellsOf } from "./wisp";
import type { Cell } from "./wisp";

export const WISP_COLUMNS = 10;
const EMPTY_BEFORE = 2;
const WISP_ROWS = 3;
const TEXT_ROW = 1;
// A time that goes from "2h1m" to "2h" and then to "1h59m" must not move the wisp each time.
const MORE_TO_COME = 4;

// Only a text has a style. The part is its index in the row, and a separator has none.
type GridCell = Cell & { style?: Style; part?: number };
export type GridRun = Omit<GridCell, "character"> & { text: string };

export function hasRoom(parts: Part[], columns: unknown, rows: unknown, isShown: boolean): boolean {
  if (!isNumber(columns) || !isNumber(rows)) {
    return false;
  }
  return rows >= WISP_ROWS && width(parts) + WISP_COLUMNS + (isShown ? 0 : MORE_TO_COME) <= columns;
}

export function gridOf(
  parts: Part[],
  columns: number,
  drawing: { rows: string[]; body: string; light: string }
): GridRun[][] {
  const texts = parts.flatMap((part, index) => [
    ...(index > 0 ? lettersOf(SEPARATOR, { style: "dim" }) : []),
    ...part.runs.flatMap((run) => lettersOf(run.text, { style: run.style, part: index }))
  ]);
  const start = columns - WISP_COLUMNS + EMPTY_BEFORE;

  return cellsOf(drawing.rows, drawing.body, drawing.light).map((cells, y) => {
    const row = new Array<GridCell>(columns).fill({ character: " " });
    if (y === TEXT_ROW) {
      texts.slice(0, columns).forEach((cell, x) => (row[x] = cell));
    }
    cells.forEach((cell, x) => {
      if (cell.color) {
        row[start + x] = cell;
      }
    });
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

// Above the text there is one row only, so a card with more lines would show its last one there.
export function inOneLine(parts: Part[], columns: number): Part[] {
  return parts.map((part) => {
    const line = part.details?.join(" · ");
    return line && columnsOf(line) <= columns - WISP_COLUMNS ? { ...part, details: [line] } : part;
  });
}

function lettersOf(text: string, look: Omit<GridCell, "character">): GridCell[] {
  return [...text].map((character) => ({ character, ...look }));
}

function isAlike(a: GridCell, b: GridCell): boolean {
  return (["style", "part", "color", "backgroundColor"] as const).every((key) => a[key] === b[key]);
}
