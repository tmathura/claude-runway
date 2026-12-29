import { burnRuns } from "./burn";
import type { Burn } from "./burn";
import { clamp, clock, isNumber, shownShare, span } from "./format";
import type { Limit, Part, PartId, Run, ShareReading, Style, Tone } from "./view";
import { afterWorkdayTime, workdayTime } from "./workdays";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

type Window = { id: PartId; label: string; ms: number; alertWithin: number; minPassed: number; minUsed: number };
type Usage = {
  window: Window;
  countsWorkdays: boolean;
  used: number;
  left: number | null;
  // The time of the pace that has passed, and its share of the whole window.
  passed: number;
  elapsed: number | null;
};
// A window that started again: its new share, and the filled cells of its old one.
export type Drain = { kind: string; to: number; cells: number };
type LimitEnd = { endsIn: number; isRecent: boolean; isAlert: boolean };

// Early in a window a small use reads as a huge pace, so the forecast waits for both.
const MIN_ELAPSED = 0.1;
const MIN_USED = 5;

const WINDOWS: Record<string, Window> = {
  five_hour: { id: "5h", label: "5h", ms: 5 * HOUR, alertWithin: 30 * MINUTE, minPassed: MIN_ELAPSED * 5 * HOUR, minUsed: MIN_USED },
  seven_day: { id: "7d", label: "7d", ms: 7 * DAY, alertWithin: DAY, minPassed: DAY, minUsed: 15 }
};

export const CELLS = 8;

export const RECENT_SPAN = 15 * MINUTE;
const MIN_GAP = 2 * MINUTE;

export const PULSE_MS = 1500;
const PULSE_SPAN = 2 * MINUTE;

function averageEnd(usage: Usage, now: number): LimitEnd | null {
  const { window, countsWorkdays, used, left, passed, elapsed } = usage;
  if (elapsed === null || left === null || elapsed < MIN_ELAPSED || used < MIN_USED || used >= 100) {
    return null;
  }

  // The share rounds, and an end at the start of a weekend must be exact. Without workdays the shown minutes stay.
  const paceLeft = countsWorkdays ? ((100 - used) * passed) / used : ((100 - used) * elapsed * window.ms) / used;
  const isAlert = paceLeft <= window.alertWithin;
  // An end this near is too urgent to wait for the window's own start.
  const counts = (passed >= window.minPassed && used >= window.minUsed) || isAlert;
  const endsIn = countsWorkdays ? afterWorkdayTime(now, paceLeft) - now : paceLeft;
  return counts && endsIn < left ? { endsIn, isRecent: false, isAlert } : null;
}

function shareAtReset({ window, used, passed, elapsed }: Usage): number | null {
  if (window.id !== "7d" || elapsed === null || passed < window.minPassed || used < window.minUsed) {
    return null;
  }

  const share = used / elapsed;
  return share < 100 ? share : null;
}

export function isSameReset(one: string, other: string): boolean {
  return Math.abs(Date.parse(one) - Date.parse(other)) < MINUTE;
}

function recentEnd(limit: Limit, { used, left }: Usage, recent: ShareReading[], now: number): number | null {
  const oldest = recent[0];
  const newest = recent.at(-1);
  if (!oldest || !newest || left === null || used >= 100) {
    return null;
  }

  const isCurrent = newest.at <= now && now - newest.at <= RECENT_SPAN;
  const isShown = isSameReset(newest.resetsAt, limit.resetsAt ?? "") && limit.percentUsed >= newest.percentUsed;
  const rise = newest.percentUsed - oldest.percentUsed;
  if (!isCurrent || !isShown || newest.at - oldest.at < MIN_GAP || rise <= 0) {
    return null;
  }

  // The time counts up to now, so that the warning fades when the use stops.
  const endsIn = ((100 - used) * (now - oldest.at)) / rise;
  return endsIn < left ? endsIn : null;
}

export function cellsOf(used: number): number {
  return used <= 0 ? 0 : clamp(Math.round((used / 100) * CELLS), 1, CELLS);
}

function bar(usedCells: number, elapsed: number | null, tone: Tone): Run[] {
  const timeCells = elapsed === null ? usedCells : Math.round(elapsed * CELLS);
  const ahead: Style = tone === "calm" ? "good" : tone;
  const behind: Style = tone === "calm" ? "good" : "plain";
  const runs: Run[] = [];

  for (let cell = 0; cell < CELLS; cell += 1) {
    let text = "▱";
    let style: Style = "dim";
    if (cell < usedCells) {
      text = "▰";
      style = cell >= timeCells ? ahead : behind;
    } else if (cell < timeCells) {
      style = "good";
    }

    const lastRun = runs.at(-1);
    if (lastRun && lastRun.style === style) {
      lastRun.text += text;
    } else {
      runs.push({ text, style });
    }
  }
  return runs;
}

export function isLimitWindow(kind: string): boolean {
  return Object.hasOwn(WINDOWS, kind);
}

function usageOf(limit: Limit, now: number, workdays: boolean): Usage | null {
  const window = isLimitWindow(limit.kind) ? WINDOWS[limit.kind] : undefined;
  if (!window || !isNumber(limit.percentUsed) || limit.percentUsed < 0) {
    return null;
  }

  const used = clamp(limit.percentUsed, 0, 100);
  const reset = typeof limit.resetsAt === "string" ? Date.parse(limit.resetsAt) : Number.NaN;
  const hasReset = Number.isFinite(reset);
  // After its reset time a reading describes a window that is over.
  if (hasReset && reset <= now) {
    return null;
  }

  const countsWorkdays = workdays && window.id === "7d";
  if (!hasReset) {
    return { window, countsWorkdays, used, left: null, passed: 0, elapsed: null };
  }

  const start = reset - window.ms;
  const passed = countsWorkdays ? workdayTime(start, now) : Math.max(0, now - start);
  const elapsed = passed / (countsWorkdays ? workdayTime(start, reset) : window.ms);
  return { window, countsWorkdays, used, left: reset - now, passed, elapsed };
}

export function limitEnd(limit: Limit, recent: ShareReading[], now: number, workdays = false): LimitEnd | null {
  const usage = usageOf(limit, now, workdays);
  if (!usage) {
    return null;
  }

  const average = averageEnd(usage, now);
  const latest = recentEnd(limit, usage, recent, now);
  return latest !== null && latest < (average?.endsIn ?? Infinity)
    ? { endsIn: latest, isRecent: true, isAlert: latest <= usage.window.alertWithin }
    : average;
}

export function limitOf(limits: Limit[], id: PartId): Limit | undefined {
  return limits.find(({ kind }) => isLimitWindow(kind) && WINDOWS[kind]?.id === id);
}

export function isReached(limits: Limit[], now: number): boolean {
  return Object.keys(WINDOWS).some((kind) => {
    const limit = limits.find((entry) => entry.kind === kind);
    return limit !== undefined && usageOf(limit, now, false)?.used === 100;
  });
}

// Between two readings only the time changes, so the end of the pulse is known when it starts.
export function pulseSteps(limits: Limit[], recent: ShareReading[], now: number): number {
  const limit = limits.find((entry) => entry.kind === "five_hour");
  const newest = recent.at(-1);
  if (!limit || !newest) {
    return 0;
  }

  const isHigh = (at: number) => {
    const end = limitEnd(limit, recent, at);
    return at - newest.at < PULSE_SPAN && end !== null && end.isRecent && end.isAlert;
  };
  let steps = 0;
  while (isHigh(now + steps * PULSE_MS)) {
    steps += 1;
  }
  return steps;
}

export function drainsOf(before: Limit[], after: Limit[]): Drain[] {
  return after.flatMap((limit) => {
    const old = before.find((entry) => entry.kind === limit.kind);
    if (!old || !isLimitWindow(limit.kind) || limit.percentUsed >= old.percentUsed) {
      return [];
    }

    // The reset times of one window can differ by some seconds.
    const isLater = Date.parse(limit.resetsAt ?? "") - Date.parse(old.resetsAt ?? "") >= MINUTE;
    const cells = cellsOf(old.percentUsed);
    return isLater && cells > cellsOf(limit.percentUsed) ? [{ kind: limit.kind, to: limit.percentUsed, cells }] : [];
  });
}

// False when the window of the drain has another share or another reset time now, or is gone.
export function goesOn(drain: Drain, before: Limit[], after: Limit[]): boolean {
  const resetOf = (limits: Limit[]) => limits.find((entry) => entry.kind === drain.kind)?.resetsAt ?? "";
  const share = after.find((entry) => entry.kind === drain.kind)?.percentUsed;
  return share === drain.to && isSameReset(resetOf(before), resetOf(after));
}

export function limitPart(
  limit: Limit,
  recent: ShareReading[],
  now: number,
  burn: Burn | null = null,
  isDim = false,
  cells = 0,
  workdays = false
): Part | null {
  const usage = usageOf(limit, now, workdays);
  if (!usage) {
    return null;
  }

  const { window, used, left, elapsed } = usage;
  const end = limitEnd(limit, recent, now, workdays);
  let tone: Tone = "calm";
  if (used >= 100 || end?.isAlert) {
    tone = "alert";
  } else if (end || used >= 90) {
    tone = "warn";
  }

  const share: Run = { text: ` ${shownShare(used)}%`, style: tone === "calm" ? "plain" : tone };
  const runs: Run[] = [
    { text: `${window.label} `, style: "label" },
    ...bar(Math.max(cells, cellsOf(used)), elapsed, tone),
    ...(burn && limit.kind === "five_hour" && limit.percentUsed === burn.to ? burnRuns(burn, share) : [share])
  ];

  if (used >= 100) {
    runs.push({ text: left === null ? " reached" : ` reached · resets in ${span(left)}`, style: "alert" });
  } else {
    if (left !== null) {
      runs.push({ text: ` ${span(left)}`, style: "dim" });
    }
    if (end) {
      const still: Style = tone === "alert" ? "alert" : "warn";
      // The pace can get normal between two steps.
      const style = isDim && end.isRecent && end.isAlert ? "dim" : still;
      runs.push({ text: ` ends in ${span(end.endsIn)}`, style });
    }
  }

  const part: Part = { id: window.id, tone, runs };
  const details = left === null ? [] : [`Resets ${clock(now + left, now)}`];
  const atReset = end ? null : shareAtReset(usage);
  if (end) {
    details.push(`At this pace it ends at ${clock(now + end.endsIn, now)}, before the reset`);
  } else if (atReset !== null) {
    part.extra = { text: ` ~${shownShare(atReset)}% at reset`, style: "dim" };
    details.push(`At this pace about ${shownShare(atReset)}% is used at the reset`);
  }
  return details.length > 0 ? { ...part, details } : part;
}
