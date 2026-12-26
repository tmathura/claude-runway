import { shownShare } from "./format";
import type { Run, Style, View } from "./view";

// frame is the one that shows now, from 0. At frames the burn is over.
export type Burn = { from: number; to: number; frames: number; frame: number };

const FULL_FRAMES = 6;
const EMBER_FRAMES = 2;
const FULL_RISE = 3;
const EMBER_RISE = 1;

export function burnOf(before: View, after: View): Burn | null {
  const from = before.mark?.fiveHour ?? null;
  const to = after.mark?.fiveHour ?? null;
  // Rounded as the cost part shows it: 17.4 - 14.4 is a little less than 3.
  const rise = Number((after.last?.fiveHourPoints ?? 0).toFixed(1));
  if (from === null || to === null || rise < EMBER_RISE) {
    return null;
  }
  return { from, to, frames: rise >= FULL_RISE ? FULL_FRAMES : EMBER_FRAMES, frame: 0 };
}

// still is the run of a still band: a space and the share.
export function burnRuns(burn: Burn, still: Run): Run[] {
  const now = still.text.trim();
  const old = `${shownShare(burn.from)}%`.padStart(now.length);
  const plain = (text: string): Run => ({ text, style: still.style });
  const glow = (text: string, ember: string, style: Style) => [
    plain(` ${text.slice(0, -2)}`),
    { text: ember, style },
    plain("%")
  ];
  const flames = (one: string, other: string, style: Style) => [
    plain(" "),
    { text: [...now].map((_, cell) => (cell % 2 === 0 ? one : other)).join(""), style }
  ];

  const frames: Run[][] =
    burn.frames === FULL_FRAMES
      ? [
          [plain(` ${old}`)],
          glow(old, "▓", "red"),
          flames("▒", "▓", "orange"),
          flames("░", "▒", "yellow"),
          [plain(" "), { text: now, style: still.style === "plain" ? "bold" : still.style }]
        ]
      : [glow(now, "▒", "orange"), [plain(" "), { text: now, style: "yellow" }]];
  return frames[burn.frame] ?? [still];
}
