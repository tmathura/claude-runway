import { clamp, count, isNumber, signed } from "./format";
import type { ContextReading, Part, Run, Tone } from "./view";

const LEVELS = "▁▂▃▄▅▆▇█";
const RECENT = 5;

type ContextState = { tokens: number; window: number; percent: number; left: number | null; tone: Tone };

export function chart(history: number[]): string {
  const low = Math.min(...history);
  const high = Math.max(...history);

  return history
    .map((tokens) => {
      const level = high === low ? 3 : Math.round(((tokens - low) / (high - low)) * (LEVELS.length - 1));
      return LEVELS[level];
    })
    .join("");
}

export function promptsLeft(room: number, history: number[]): number | null {
  const grew: number[] = [];
  for (let turn = Math.max(1, history.length - RECENT); turn < history.length; turn += 1) {
    const change = (history[turn] ?? 0) - (history[turn - 1] ?? 0);
    if (change > 0) {
      grew.push(change);
    } else if (change < 0) {
      // A drop is a compaction or a clear: the pace before it says nothing about the pace after.
      grew.length = 0;
    }
  }

  // One turn that grew is not a pace.
  if (grew.length < 2) {
    return null;
  }

  const mean = grew.reduce((sum, change) => sum + change, 0) / grew.length;
  return Math.max(0, Math.floor(room / mean));
}

function shareTone(percent: number): Tone {
  if (percent >= 90) {
    return "alert";
  }
  return percent >= 75 ? "warn" : "calm";
}

// pace holds only the turns since the context last shrank.
export function contextState(context: ContextReading | null, pace: number[]): ContextState | null {
  if (!context || !isNumber(context.tokens) || !isNumber(context.window) || context.window <= 0) {
    return null;
  }

  const { tokens, window } = context;
  const percent = clamp(isNumber(context.percent) ? context.percent : (tokens / window) * 100, 0, 100);
  // A count below the last turn's is a compaction that no turn has followed yet: the pace is old.
  const left = tokens < (pace.at(-1) ?? 0) ? null : promptsLeft(window - tokens, pace);

  let tone = shareTone(percent);
  if (left !== null && left <= 3) {
    tone = "alert";
  } else if (tone === "calm" && left !== null && left <= 10) {
    tone = "warn";
  }
  return { tokens, window, percent, left, tone };
}

export function leftText(left: number | null): string | null {
  return left !== null && left < 100 ? `~${left} left` : null;
}

// history draws the chart, and pace makes the forecast.
export function contextPart(context: ContextReading | null, history: number[], pace = history): Part | null {
  const state = contextState(context, pace);
  if (!state) {
    return null;
  }

  const { tokens, window, percent, left, tone } = state;
  const runs: Run[] =
    tone === "calm"
      ? [{ text: "ctx ", style: "label" }, { text: count(tokens), style: "plain" }]
      : [{ text: `ctx ${count(tokens)}`, style: tone }];
  runs.push({ text: ` ${Math.round(percent)}%`, style: "dim" });

  if (history.length >= 2) {
    runs.push({ text: " ", style: "plain" });
    for (const [turn, text] of [...chart(history)].entries()) {
      const share = shareTone(((history[turn] ?? 0) / window) * 100);
      runs.push({ text, style: share === "calm" ? "good" : share });
    }
    runs.push({ text: ` ${signed((history.at(-1) ?? 0) - (history.at(-2) ?? 0))}`, style: "dim" });
  }
  const forecast = leftText(left);
  if (forecast) {
    runs.push({ text: ` ${forecast}`, style: tone === "calm" ? "dim" : tone });
  }

  return { id: "context", tone, runs };
}
