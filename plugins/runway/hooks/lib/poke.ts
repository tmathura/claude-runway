import type { WispState } from "./acts";
import { cacheState } from "./cache";
import { contextState, leftText } from "./context";
import { shownShare, span } from "./format";
import { cacheFactsOf } from "./layout";
import type { Facts } from "./layout";
import { isReached, limitEnd, limitOf } from "./limits";
import { isRecord } from "./view";
import type { Part, PartId, View } from "./view";
import { elements } from "./wisp";

// What a click on the wisp does.
export type Reaction = "move" | "jump" | "spin" | "annoyed";
// times has the clicks of the last seconds. count starts again after the annoyed wisp, and tricks does not.
export type Clicks = { times: number[]; count: number; tricks: number };

const FAST_CLICKS = 5;
const FAST_MS = 5000;
const CLICKS_FOR_TRICK = 3;

export const NO_CLICKS: Clicks = { times: [], count: 0, tricks: 0 };
// The place of a kind in this list is the number that is saved.
export const KINDS = Object.keys(elements);

export function poked({ times, count, tricks }: Clicks, now: number): { clicks: Clicks; does: Reaction } {
  const recent = [...times.filter((at) => now - at <= FAST_MS), now];
  if (recent.length >= FAST_CLICKS) {
    return { clicks: { ...NO_CLICKS, tricks }, does: "annoyed" };
  }
  if ((count + 1) % CLICKS_FOR_TRICK > 0) {
    return { clicks: { times: recent, count: count + 1, tricks }, does: "move" };
  }
  return { clicks: { times: recent, count: count + 1, tricks: tricks + 1 }, does: tricks % 2 ? "spin" : "jump" };
}

export function nextKind(kind: number): number {
  return (kind + 1) % KINDS.length;
}

// The saved kind, when it was picked while the option had its present value.
export function keptKind(saved: unknown, option: number): number | null {
  return isRecord(saved) && isKind(saved.kind) && isKind(option) && saved.option === option ? saved.kind : null;
}

function isKind(value: unknown): value is number {
  return typeof value === "number" && KINDS[value] !== undefined;
}

// Why the wisp looks as it does. parts are the ones that gave the state.
export function reasonOf(state: WispState, view: View, parts: Part[], facts: Facts): string {
  const { running } = view.agents;
  switch (state) {
    case "reached":
      return `Used up: ${parts.filter(({ id }) => isUsedUp(id, view, facts.now)).map(({ id }) => id).join(", ")}`;
    case "asleep":
      return "Asleep: the cache is cold";
    case "agents":
      return running === 1 ? "1 agent is running" : `${running} agents are running`;
    case "works":
      return "Claude is working";
    case "calm":
      return "All is calm";
  }

  const [name, tone] = state === "red" ? ["Red", "alert"] : ["Yellow", "warn"];
  const part = parts.find((entry) => entry.tone === tone);
  const figure = part && figureOf(part.id, view, facts);
  return figure ? `${name}: ${figure}` : name;
}

function isUsedUp(id: PartId, view: View, now: number): boolean {
  const limit = limitOf(view.limits, id);
  return limit !== undefined && isReached([limit], now);
}

function figureOf(id: PartId, view: View, facts: Facts): string | null {
  const limit = limitOf(view.limits, id);
  if (limit) {
    const end = limitEnd(limit, id === "5h" ? view.recent : [], facts.now, facts.workdays);
    return `${id} is at ${shownShare(limit.percentUsed)}%${end ? `, ends in ${span(end.endsIn)}` : ""}`;
  }

  const context = id === "context" ? contextState(view.context, view.pace) : null;
  if (context) {
    const left = leftText(context.left);
    return `ctx is at ${Math.round(context.percent)}%${left ? `, ${left}` : ""}`;
  }

  if (id === "cache" && view.cache) {
    const { isChanged, left } = cacheState(view.cache, cacheFactsOf(view, facts));
    return isChanged ? "the model changed" : `the cache goes cold in ${span(left)}`;
  }
  return null;
}
