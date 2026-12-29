import { isNumber } from "./format";
import { RECENT_SPAN, isSameReset } from "./limits";
import type {
  Agents,
  CacheReading,
  ContextReading,
  CostMark,
  LastTurn,
  Limit,
  ShareReading,
  View
} from "../../types";

export type Tone = "calm" | "warn" | "alert";
// The steps of the fire, from the hottest one.
type Fire = "red" | "orange" | "yellow";
export type Style = "plain" | "dim" | "label" | "quiet" | "good" | "warn" | "alert" | Fire | "bold";
export type Run = { text: string; style: Style };
export type PartId = "5h" | "7d" | "context" | "cache" | "cost" | "agents";
// The extra text shows only when the row has room left for it. The details are the lines of the
// part's card, which is not in the row.
export type Part = { id: PartId; tone: Tone; runs: Run[]; extra?: Run; details?: string[] };

// The view is the mod's state contract, which Claude Code reads from one file with no imports.
export type { Agents, CacheReading, ContextReading, CostMark, LastTurn, Limit, ShareReading, View };

// What Claude Code reports. Every field can be absent or wrong: the API is early access.
export type Reading = { context?: unknown; rateLimits?: unknown; cost?: unknown; changed?: unknown };
export type TurnTokens = {
  input_tokens?: unknown;
  cache_read_input_tokens?: unknown;
  cache_creation_input_tokens?: unknown;
  ephemeral_5m_input_tokens?: unknown;
  ephemeral_1h_input_tokens?: unknown;
};
export type Turn = {
  reading: Reading;
  tokens: TurnTokens | null;
  now: number;
  model: string | null;
};

export const HISTORY = 8;

export const SHORT_LIFE = 5 * 60_000;
export const LONG_LIFE = 60 * 60_000;

export const EMPTY: View = {
  limits: [],
  limitsAt: null,
  ownAt: null,
  recent: [],
  context: null,
  history: [],
  pace: [],
  cache: null,
  cacheLife: null,
  isCompacted: false,
  usd: null,
  mark: null,
  last: null,
  agents: { running: 0, total: 0 }
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function cleanLimits(value: unknown): Limit[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const limits: Limit[] = [];
  for (const entry of value) {
    if (isRecord(entry) && typeof entry.kind === "string" && isNumber(entry.percentUsed) && entry.percentUsed >= 0) {
      const limit: Limit = { kind: entry.kind, percentUsed: entry.percentUsed };
      if (typeof entry.resetsAt === "string") {
        limit.resetsAt = entry.resetsAt;
      }
      limits.push(limit);
    }
  }
  return limits;
}

function cleanContext(value: unknown): ContextReading | null {
  if (!isRecord(value) || !isNumber(value.window) || value.window <= 0) {
    return null;
  }

  const context: ContextReading = { window: value.window };
  if (isNumber(value.tokens) && value.tokens >= 0) {
    context.tokens = value.tokens;
  }
  if (isNumber(value.percent) && value.percent >= 0) {
    context.percent = value.percent;
  }
  return context;
}

function cleanUsd(value: unknown): number | null {
  return isRecord(value) && isNumber(value.usd) && value.usd >= 0 ? value.usd : null;
}

function cleanCache(tokens: TurnTokens | null, now: number, model: string | null): CacheReading | null {
  if (!tokens) {
    return null;
  }

  const read = tokens.cache_read_input_tokens;
  const written = tokens.cache_creation_input_tokens;
  const fresh = tokens.input_tokens;
  if (!isNumber(read) || !isNumber(written) || !isNumber(fresh) || read < 0 || written < 0 || fresh < 0) {
    return null;
  }
  // A turn that sent nothing to the model renews no cache.
  if (read + written + fresh === 0) {
    return null;
  }
  return { at: now, read, written, fresh, model };
}

function lifeOf(tokens: TurnTokens | null): number | null {
  const short = tokens?.ephemeral_5m_input_tokens;
  const long = tokens?.ephemeral_1h_input_tokens;
  if (!isNumber(short) || !isNumber(long) || short < 0 || long < 0 || short + long === 0) {
    return null;
  }
  // After a turn that wrote both kinds, a part of the cache is cold when the shorter life ends.
  return short > 0 ? SHORT_LIFE : LONG_LIFE;
}

function markOf(usd: number | null, limits: Limit[]): CostMark {
  const limit = limits.find((entry) => entry.kind === "five_hour");
  return { usd, fiveHour: limit?.percentUsed ?? null, resetsAt: limit?.resetsAt ?? null };
}

// A mark from a window that has ended since is another window's figure: no difference to show.
function sameWindow(mark: CostMark, now: number): boolean {
  return typeof mark.resetsAt !== "string" || !(now >= Date.parse(mark.resetsAt));
}

// A figure that went down means the window or the session started again: no difference to show.
function grown(now: number | null, before: number | null): number | null {
  return now !== null && before !== null && now >= before ? now - before : null;
}

// True when Claude Code says the limits themselves moved, which an empty list alone does not say.
export function limitsChanged(reading: Reading): boolean {
  return Array.isArray(reading.changed) && reading.changed.includes("rateLimits");
}

function withShare(recent: ShareReading[], limits: Limit[], at: number): ShareReading[] {
  const limit = limits.find((entry) => entry.kind === "five_hour");
  const resetsAt = limit?.resetsAt;
  // A long answer can end after the reset and still bring the share of the window that is over.
  if (!limit || resetsAt === undefined || !(Date.parse(resetsAt) > at)) {
    return recent;
  }

  const { percentUsed } = limit;
  const kept = recent.filter(
    (entry) => isSameReset(entry.resetsAt, resetsAt) && entry.at < at && at - entry.at <= RECENT_SPAN
  );
  // The share of one window only rises: a lower one is an older figure that came late.
  return kept.some((entry) => entry.percentUsed > percentUsed) ? kept : [...kept, { at, percentUsed, resetsAt }];
}

// Limits that an event of this session brought: the shown ones are then its own.
function withOwnLimits(view: View, limits: Limit[], now: number): View {
  return { ...view, limits, limitsAt: now, ownAt: now, recent: withShare(view.recent, limits, now) };
}

export function withMeasure(view: View, reading: Reading, now: number): View {
  const next = withFigures(view, reading);
  // An empty list also comes before the first answer of a session. It clears a reading only when
  // Claude Code says the limits left, as after a change to an account that has none.
  const limits = limitsChanged(reading) ? usableLimits(reading.rateLimits) : null;
  return limits ? withOwnLimits(next, limits, now) : next;
}

// An empty list says that the account has no limits. A list that is absent or wrong says nothing.
function usableLimits(list: unknown): Limit[] | null {
  const limits = cleanLimits(list);
  return limits.length > 0 || (Array.isArray(list) && list.length === 0) ? limits : null;
}

// The figures of a reading that does not say the limits are new.
function withFigures(view: View, reading: Reading): View {
  const limits = cleanLimits(reading.rateLimits);
  const context = cleanContext(reading.context);
  // A reading with no token count would hide the part: the last count for the same window stands.
  const hasNoCount =
    context && !isNumber(context.tokens) && isNumber(view.context?.tokens) && view.context.window === context.window;
  const count = hasNoCount ? undefined : context?.tokens;

  return {
    ...view,
    // A count below the last turn's is a compaction: the pace before it says nothing about after.
    pace: isNumber(count) && count < (view.pace.at(-1) ?? 0) ? [] : view.pace,
    // These limits can be old: they do not replace a newer reading of another session, and do not
    // come back after the account lost them.
    limits: limits.length > 0 && view.limitsAt === view.ownAt && !hasNoLimits(view) ? limits : view.limits,
    context: (hasNoCount ? null : context) ?? view.context,
    usd: cleanUsd(reading.cost) ?? view.usd
  };
}

// A saved reading is another session's. It is shown only while its own reset time says it holds.
function savedLimits(saved: unknown, now: number): Limit[] {
  return cleanLimits(isRecord(saved) ? saved.limits : null).filter(
    (limit) => typeof limit.resetsAt === "string" && Date.parse(limit.resetsAt) > now
  );
}

export function savedAt(saved: unknown, now: number): number | null {
  // A time saved while the clock was wrong would stop every later save until that time.
  return isRecord(saved) && isNumber(saved.at) && saved.at <= now ? saved.at : null;
}

// The last limits of this session were an empty list: a saved reading is then another account's.
function hasNoLimits(view: View): boolean {
  return view.limits.length === 0 && view.ownAt !== null && view.limitsAt === view.ownAt;
}

export function withSaved(view: View, saved: unknown, now: number): View {
  const limits = savedLimits(saved, now);
  if (view.limits.length > 0 || limits.length === 0 || hasNoLimits(view)) {
    return view;
  }
  const at = savedAt(saved, now);
  return { ...view, limits, limitsAt: at, recent: at === null ? view.recent : withShare(view.recent, limits, at) };
}

export function withNewer(view: View, saved: unknown, now: number): View {
  const at = savedAt(saved, now);
  const limits = savedLimits(saved, now);
  // After the clock was set back, a time in the future would keep every later reading out.
  const shownAt = view.limitsAt !== null && view.limitsAt <= now ? view.limitsAt : null;

  // The same object back means "nothing to write" to the caller.
  if (at === null || (shownAt !== null && at <= shownAt) || limits.length === 0 || hasNoLimits(view)) {
    return view;
  }
  return { ...view, limits, limitsAt: at, recent: withShare(view.recent, limits, at) };
}

export function withStart(view: View, reading: Reading): View {
  const limits = cleanLimits(reading.rateLimits);
  // No answer of this session brought these limits, so nothing says how old they are.
  const own = limits.length > 0 ? { ...view, limits, limitsAt: null, ownAt: null } : view;
  const next = withFigures(own, reading);
  // The mark is this session's own figure. A saved reading is older, and the difference to it
  // would count other sessions' use as the first prompt's.
  return { ...next, mark: next.mark ?? markOf(next.usd, limits) };
}

// A new conversation in the same process: the limits, the agents and the life of the cache go on,
// the rest starts again. No session.start comes for it, so the 5-hour mark stays as the start of its
// first prompt. The dollar total is the old conversation's and goes.
export function withClear(view: View): View {
  const { limits, limitsAt, ownAt, recent, cacheLife, agents, mark } = view;
  return { ...EMPTY, limits, limitsAt, ownAt, recent, cacheLife, agents, mark: mark && { ...mark, usd: null } };
}

export function withTurn(view: View, turn: Turn): View {
  const measured = withFigures(view, turn.reading);
  const cache = cleanCache(turn.tokens, turn.now, turn.model);
  // Only a count that this answer brought is a new point. The count that stands from before is not.
  const own = cleanContext(turn.reading.context)?.tokens;
  const tokens = cache && isNumber(own) ? own : null;
  // After an answer, the list is what the account has. An empty one then means "no limits", also
  // when the limits shown came from another session's saved reading.
  const limits = usableLimits(turn.reading.rateLimits);
  const next = cache && limits ? withOwnLimits(measured, limits, turn.now) : measured;
  const mark = markOf(next.usd, limits ?? []);
  // The mark is this session's own figure. A turn that brings no 5-hour reading keeps the mark from
  // before, and never takes the figure that another session saved.
  if (mark.fiveHour === null && view.mark && next.limits.some((limit) => limit.kind === "five_hour")) {
    mark.fiveHour = view.mark.fiveHour;
    mark.resetsAt = view.mark.resetsAt;
  }

  return {
    ...next,
    history: isNumber(tokens) ? [...next.history, tokens].slice(-HISTORY) : next.history,
    pace: isNumber(tokens) ? [...next.pace, tokens].slice(-HISTORY) : next.pace,
    // A turn with no token counts was interrupted: the cache of the turn before still stands.
    cache: cache ?? next.cache,
    cacheLife: lifeOf(turn.tokens) ?? next.cacheLife,
    isCompacted: cache ? false : next.isCompacted,
    mark,
    last: view.mark
      ? {
          usd: grown(mark.usd, view.mark.usd),
          fiveHourPoints: sameWindow(view.mark, turn.now) ? grown(mark.fiveHour, view.mark.fiveHour) : null
        }
      : null
  };
}

export function withCompact(view: View): View {
  return { ...view, pace: [], cache: null, isCompacted: true };
}

export function withAgents(view: View, list: unknown): View {
  const agents = Array.isArray(list) ? list : [];
  const running = agents.filter((agent) => isRecord(agent) && agent.status === "running").length;

  // The same object back means "nothing to write" to the caller.
  if (view.agents.running === running && view.agents.total === agents.length) {
    return view;
  }
  return { ...view, agents: { running, total: agents.length } };
}
