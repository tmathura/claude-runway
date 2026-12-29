import type { Burn } from "./burn";
import { cachePart } from "./cache";
import type { CacheFacts } from "./cache";
import { contextPart } from "./context";
import { isNumber } from "./format";
import { isLimitWindow, limitPart } from "./limits";
import type { Drain } from "./limits";
import { agentsPart, costPart } from "./meters";
import type { Part, PartId, ShareReading, Tone, View } from "./view";

export const SEPARATOR = " │ ";

export type Facts = {
  now: number;
  model: string | null;
  isWorking: boolean;
  burn: Burn | null;
  // The pulse of the recent pace is at a dim step.
  isDim: boolean;
  // The bars that empty, and the frame that shows now.
  drains: Drain[];
  frame: number;
  // The 7-day limit counts only workdays.
  workdays?: boolean;
};

const URGENCY: Record<Tone, number> = { alert: 0, warn: 1, calm: 2 };

// The first name is the first part to go when the row is too narrow.
const DROP_ORDER: PartId[] = ["agents", "cost", "cache", "context", "7d", "5h"];

export function cacheFactsOf(view: View, { now, model, isWorking }: Facts): CacheFacts {
  return {
    now,
    life: view.cacheLife,
    isSubscription: isSubscription(view),
    model,
    isWorking,
    tokens: view.context?.tokens ?? null
  };
}

// Only a 5-hour or a 7-day window marks a subscription: a gateway's spend limit does not.
function isSubscription(view: View): boolean {
  return view.limits.some((entry) => isLimitWindow(entry.kind));
}

export function describe(view: View, facts: Facts): Part[] {
  const limit = (kind: string, recent: ShareReading[]) => {
    const reading = view.limits.find((entry) => entry.kind === kind);
    if (!reading) {
      return null;
    }
    const drain = facts.drains.find((entry) => entry.kind === kind && entry.to === reading.percentUsed);
    const cells = drain ? drain.cells - facts.frame : 0;
    return limitPart(reading, recent, facts.now, facts.burn, facts.isDim, cells, facts.workdays);
  };

  const parts = [
    limit("five_hour", view.recent),
    limit("seven_day", []),
    contextPart(view.context, view.history, view.pace),
    cachePart(view.cache, view.isCompacted, cacheFactsOf(view, facts)),
    costPart(view.usd, view.last, isSubscription(view)),
    agentsPart(view.agents)
  ];

  return parts.filter((part): part is Part => part !== null);
}

// Every character the band draws takes one cell, so the count of characters is the width.
export function columnsOf(text: string): number {
  return [...text].length;
}

export function width(parts: Part[]): number {
  return columnsOf(parts.map((part) => part.runs.map((run) => run.text).join("")).join(SEPARATOR));
}

// The column in which a part of the row starts.
export function startOf(row: Part[], index: number): number {
  return index === 0 ? 0 : width(row.slice(0, index)) + columnsOf(SEPARATOR);
}

// The width of the card of a part in the row, and how far it moves from the left edge of its part.
export function placeCard(row: Part[], index: number, columns?: number): { width: number; left: number } {
  const room = isNumber(columns) ? columns : Infinity;
  const card = Math.min(room, Math.max(...(row[index]?.details ?? []).map(columnsOf)));
  // The surface cuts a card off at the edge of the band.
  return { width: card, left: Math.min(0, room - card - startOf(row, index)) };
}

export function arrange(parts: Part[], columns?: number): Part[] {
  // The sort is stable: parts of one urgency keep the order they came in.
  const row = [...parts].sort((a, b) => URGENCY[a.tone] - URGENCY[b.tone]);
  const room = isNumber(columns) ? columns : Infinity;

  while (row.length > 0 && width(row) > room) {
    const calmest = Math.max(...row.map((part) => URGENCY[part.tone]));
    const candidates = row.filter((part) => URGENCY[part.tone] === calmest);
    const drop = DROP_ORDER.map((id) => candidates.find((part) => part.id === id)).find((part) => part);
    if (!drop) {
      break;
    }
    row.splice(row.indexOf(drop), 1);
  }

  // The last part to go is the first to get its extra text.
  return DROP_ORDER.reduceRight((shown, id) => {
    const full = shown.map((part) =>
      part.id === id && part.extra ? { ...part, runs: [...part.runs, part.extra] } : part
    );
    return width(full) <= room ? full : shown;
  }, row);
}
