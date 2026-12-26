import { burnRuns } from "./burn";
import type { Burn } from "./burn";
import { clamp, isNumber, shownShare, span } from "./format";
import type { Limit, Part, PartId, Run, ShareReading, Style, Tone } from "./view";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

type Window = { id: PartId; label: string; ms: number; alertWithin: number };
type Usage = { window: Window; used: number; left: number | null; elapsed: number | null };
type LimitEnd = { endsIn: number; isRecent: boolean; isAlert: boolean };

const WINDOWS: Record<string, Window> = {
  five_hour: { id: "5h", label: "5h", ms: 5 * HOUR, alertWithin: 30 * MINUTE },
  seven_day: { id: "7d", label: "7d", ms: 7 * DAY, alertWithin: DAY }
};

export const CELLS = 8;

// Early in a window a small use reads as a huge pace, so the forecast waits for both.
const MIN_ELAPSED = 0.1;
const MIN_USED = 5;

export const RECENT_SPAN = 15 * MINUTE;
const MIN_GAP = 2 * MINUTE;

function averageEnd({ window, used, left, elapsed }: Usage): number | null {
  if (elapsed === null || left === null || elapsed < MIN_ELAPSED || used < MIN_USED || used >= 100) {
    return null;
  }

  const endsIn = ((100 - used) * elapsed * window.ms) / used;
  return endsIn < left ? endsIn : null;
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

function bar(used: number, elapsed: number | null, tone: Tone): Run[] {
  const usedCells = used <= 0 ? 0 : clamp(Math.round((used / 100) * CELLS), 1, CELLS);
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

function usageOf(limit: Limit, now: number): Usage | null {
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

  const left = hasReset ? reset - now : null;
  const elapsed = left === null ? null : clamp((window.ms - left) / window.ms, 0, 1);
  return { window, used, left, elapsed };
}

export function limitEnd(limit: Limit, recent: ShareReading[], now: number): LimitEnd | null {
  const usage = usageOf(limit, now);
  if (!usage) {
    return null;
  }

  const average = averageEnd(usage) ?? Infinity;
  const latest = recentEnd(limit, usage, recent, now) ?? Infinity;
  const endsIn = Math.min(average, latest);
  return endsIn === Infinity
    ? null
    : { endsIn, isRecent: latest < average, isAlert: endsIn <= usage.window.alertWithin };
}

export function limitPart(limit: Limit, recent: ShareReading[], now: number, burn: Burn | null = null): Part | null {
  const usage = usageOf(limit, now);
  if (!usage) {
    return null;
  }

  const { window, used, left, elapsed } = usage;
  const end = limitEnd(limit, recent, now);
  let tone: Tone = "calm";
  if (used >= 100 || end?.isAlert) {
    tone = "alert";
  } else if (end || used >= 90) {
    tone = "warn";
  }

  const share: Run = { text: ` ${shownShare(used)}%`, style: tone === "calm" ? "plain" : tone };
  const runs: Run[] = [
    { text: `${window.label} `, style: "label" },
    ...bar(used, elapsed, tone),
    ...(burn && limit.kind === "five_hour" && limit.percentUsed === burn.to ? burnRuns(burn, share) : [share])
  ];

  if (used >= 100) {
    runs.push({ text: left === null ? " reached" : ` reached · resets in ${span(left)}`, style: "alert" });
  } else {
    if (left !== null) {
      runs.push({ text: ` ${span(left)}`, style: "dim" });
    }
    if (end) {
      runs.push({ text: ` ends in ${span(end.endsIn)}`, style: tone === "alert" ? "alert" : "warn" });
    }
  }

  return { id: window.id, tone, runs };
}
