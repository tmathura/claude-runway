import { contextState } from "./context";
import { shownShare, span } from "./format";
import { isSameReset, limitEnd, limitPart } from "./limits";
import type { View } from "./view";

const MINUTE = 60_000;

const NAMES = { five_hour: "5-hour limit", seven_day: "7-day limit" };

type Told = { kind: string; resetsAt: string };
// Only the context has no reset time.
export type Alert = { kind: string; resetsAt: string | null; text: string };
type LimitAlert = Alert & Told;

function limitAlert(
  view: View,
  kind: keyof typeof NAMES,
  now: number,
  workdays: boolean
): (LimitAlert & { rank: number }) | null {
  const limit = view.limits.find((entry) => entry.kind === kind);
  // As in the band, the recent readings are those of the 5-hour limit.
  const recent = kind === "five_hour" ? view.recent : [];
  if (!limit || limitPart(limit, recent, now, null, false, 0, workdays)?.tone !== "alert") {
    return null;
  }

  const { resetsAt = "", percentUsed } = limit;
  const left = Date.parse(resetsAt) - now;
  // Without a reset date the window has no name to remember.
  if (Number.isNaN(left)) {
    return null;
  }
  if (percentUsed >= 100) {
    // Below every end, and the lowest for the limit that resets last.
    return { kind, resetsAt, text: `${NAMES[kind]} reached, resets in ${span(left)}`, rank: -left };
  }

  const end = limitEnd(limit, recent, now, workdays);
  const text = `${NAMES[kind]}: ${shownShare(percentUsed)}% used, ends in ${span(end?.endsIn ?? 0)}`;
  return end && { kind, resetsAt, text, rank: end.endsIn };
}

function contextAlert(view: View): Alert | null {
  // After a compaction the count is the old one until the next answer.
  const state = view.isCompacted ? null : contextState(view.context, view.pace);
  if (state?.tone !== "alert") {
    return null;
  }

  const { percent, left } = state;
  let room = "";
  if (left === 0) {
    room = ", no room for one more prompt";
  } else if (left !== null && left <= 3) {
    room = `, about ${left} ${left === 1 ? "prompt" : "prompts"} left`;
  }
  return { kind: "context", resetsAt: null, text: `Context: ${Math.round(percent)}% full${room}` };
}

// The red parts, the most urgent first.
export function alertsOf(view: View, now: number, workdays = false): Alert[] {
  const limits = [limitAlert(view, "five_hour", now, workdays), limitAlert(view, "seven_day", now, workdays)]
    .filter((alert) => alert !== null)
    .sort((a, b) => a.rank - b.rank)
    .map(({ kind, resetsAt, text }) => ({ kind, resetsAt, text }));
  const context = contextAlert(view);
  return context ? [...limits, context] : limits;
}

function toldOf(saved: unknown, now: number): Told[] {
  return (Array.isArray(saved) ? saved : []).filter(
    (entry) =>
      typeof entry?.kind === "string" &&
      typeof entry.resetsAt === "string" &&
      // Until then a reading can name the same window with a later reset time.
      now - Date.parse(entry.resetsAt) < MINUTE
  );
}

export function untold(alerts: Alert[], saved: unknown, now: number): LimitAlert[] {
  const told = toldOf(saved, now);
  return alerts.filter(
    (alert): alert is LimitAlert =>
      alert.resetsAt !== null &&
      !told.some((entry) => entry.kind === alert.kind && isSameReset(entry.resetsAt, alert.resetsAt ?? ""))
  );
}

export function withTold(saved: unknown, alerts: Told[], now: number): Told[] {
  return [...toldOf(saved, now), ...alerts.map(({ kind, resetsAt }) => ({ kind, resetsAt }))];
}
