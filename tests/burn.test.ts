import test from "node:test";
import assert from "node:assert/strict";

import { burnOf, burnRuns } from "../plugins/runway/hooks/lib/burn";
import type { Burn } from "../plugins/runway/hooks/lib/burn";
import { EMPTY, withStart, withTurn } from "../plugins/runway/hooks/lib/view";
import type { Run, Style, View } from "../plugins/runway/hooks/lib/view";

const NOW = Date.parse("2026-11-13T10:00:00Z");
const RESET = "2026-11-13T12:00:00Z";
const NEXT_RESET = "2026-11-13T17:00:00Z";

const tokens = { input_tokens: 200, cache_read_input_tokens: 9500, cache_creation_input_tokens: 300 };
const limits = (percentUsed: number, resetsAt = RESET) => ({
  rateLimits: [{ kind: "five_hour", percentUsed, resetsAt }]
});
const started = (percentUsed: number) => withStart(EMPTY, limits(percentUsed));
const answered = (view: View, reading: object, now = NOW) => withTurn(view, { reading, tokens, now, model: null });
const rise = (from: number, to: number) => burnOf(started(from), answered(started(from), limits(to)));

test("the rise decides between the full burn, the ember and none", () => {
  assert.equal(rise(38, 38.9), null);
  assert.deepEqual(rise(38, 39), { from: 38, to: 39, frames: 2, frame: 0 });
  assert.deepEqual(rise(38, 40.9), { from: 38, to: 40.9, frames: 2, frame: 0 });
  assert.deepEqual(rise(38, 41), { from: 38, to: 41, frames: 6, frame: 0 });
});

test("the rise counts as the cost part shows it, to a tenth of a point", () => {
  assert.ok(17.4 - 14.4 < 3);
  assert.equal(rise(14.4, 17.4)?.frames, 6);
  assert.equal(rise(10, 10.94), null);
});

test("no burn without a rise to show", async (t) => {
  const first = started(38);

  await t.test("the share fell", () => assert.equal(rise(38, 30), null));
  await t.test("there is no mark", () => assert.equal(burnOf(EMPTY, answered(EMPTY, limits(41))), null));
  await t.test("the mark has no 5-hour share", () => {
    const bare = withStart(EMPTY, {});
    assert.equal(burnOf(bare, answered(bare, limits(41))), null);
  });
  await t.test("the account has no limits", () => {
    assert.equal(burnOf(first, answered(first, { rateLimits: [] })), null);
  });
  await t.test("the window of the mark has ended", () => {
    const after = answered(first, limits(60, NEXT_RESET), Date.parse(RESET));
    assert.equal(burnOf(first, after), null);
  });
});

const FULL = 6;
const EMBER = 2;
const still = (text: string, style: Style = "plain"): Run => ({ text, style });
const frames = (from: number, to: number, count: number, run: Run) =>
  Array.from({ length: count + 1 }, (_, frame) => burnRuns({ from, to, frames: count, frame }, run));
const texts = (all: Run[][]) => all.map((runs) => runs.map((run) => run.text).join(""));
const inks = (runs: Run[] | undefined) =>
  runs?.filter((run) => run.text.trim() !== "").map((run) => [run.text.trim(), run.style]);

test("the full burn goes from the old value to the new one", () => {
  const all = frames(38, 41, FULL, still(" 41%"));

  assert.deepEqual(texts(all), [" 38%", " 3▓%", " ▒▓▒", " ░▒░", " 41%", " 41%", " 41%"]);
  assert.deepEqual(all.map(inks), [
    [["38%", "plain"]],
    [["3", "plain"], ["▓", "red"], ["%", "plain"]],
    [["▒▓▒", "orange"]],
    [["░▒░", "yellow"]],
    [["41%", "bold"]],
    [["41%", "plain"]],
    [["41%", "plain"]]
  ]);
  assert.deepEqual(all.at(-1), [still(" 41%")]);
});

test("the ember glows on the last digit and then in yellow", () => {
  const all = frames(38, 41, EMBER, still(" 41%"));

  assert.deepEqual(texts(all), [" 4▒%", " 41%", " 41%"]);
  assert.deepEqual(all.map(inks), [
    [["4", "plain"], ["▒", "orange"], ["%", "plain"]],
    [["41%", "yellow"]],
    [["41%", "plain"]]
  ]);
});

test("each frame is as wide as the new value", () => {
  assert.deepEqual(texts(frames(9, 12, FULL, still(" 12%"))), ["  9%", "  ▓%", " ▒▓▒", " ░▒░", " 12%", " 12%", " 12%"]);
  assert.deepEqual(texts(frames(2, 5, FULL, still(" 5%"))), [" 2%", " ▓%", " ▒▓", " ░▒", " 5%", " 5%", " 5%"]);
  assert.deepEqual(texts(frames(4, 5, EMBER, still(" 5%"))), [" ▒%", " 5%", " 5%"]);
  assert.deepEqual(texts(frames(97, 100, FULL, still(" 100%", "alert"))), [
    "  97%",
    "  9▓%",
    " ▒▓▒▓",
    " ░▒░▒",
    " 100%",
    " 100%",
    " 100%"
  ]);
  assert.deepEqual(texts(frames(98, 100, EMBER, still(" 100%", "alert"))), [" 10▒%", " 100%", " 100%"]);
});

test("the old value is rounded as the band shows a share", () => {
  assert.equal(texts(frames(96.6, 99.7, FULL, still(" 99%", "warn")))[0], " 97%");
  assert.equal(texts(frames(5, 140, FULL, still(" 100%", "alert")))[0], "   5%");
});

test("a rise that does not change the shown number still shows its ember", () => {
  assert.deepEqual(texts(frames(98.6, 99.9, EMBER, still(" 99%", "warn"))), [" 9▒%", " 99%", " 99%"]);
});

test("a part that warns keeps its colour where there is no fire, and is not bold", () => {
  for (const style of ["warn", "alert"] as const) {
    const all = frames(88, 91, FULL, still(" 91%", style));

    assert.deepEqual(all.map(inks), [
      [["88%", style]],
      [["8", style], ["▓", "red"], ["%", style]],
      [["▒▓▒", "orange"]],
      [["░▒░", "yellow"]],
      [["91%", style]],
      [["91%", style]],
      [["91%", style]]
    ]);
    assert.deepEqual(inks(frames(88, 91, EMBER, still(" 91%", style))[1]), [["91%", "yellow"]]);
  }
});
