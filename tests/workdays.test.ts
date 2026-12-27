import test from "node:test";
import assert from "node:assert/strict";

import { limitEnd, limitPart } from "../plugins/runway/hooks/lib/limits";
import type { Limit, Part } from "../plugins/runway/hooks/lib/view";
import { afterWorkdayTime, workdayTime } from "../plugins/runway/hooks/lib/workdays";

// In 2026 its summer time starts on Friday 24 April, which has no midnight, and ends on Thursday 29 October.
process.env.TZ = "Africa/Cairo";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const local = (month: number, day: number, hour = 0, minute = 0) => new Date(2026, month - 1, day, hour, minute).getTime();

test("the workday time between two moments", async (t) => {
  const cases: [string, number, number, number][] = [
    ["inside one day", local(11, 11, 9), local(11, 11, 17, 30), 8.5 * HOUR],
    ["over a weekend", local(11, 13, 18), local(11, 16, 9), 15 * HOUR],
    ["from a moment in a weekend", local(11, 14, 15), local(11, 16, 9), 9 * HOUR],
    ["to a moment in a weekend", local(11, 13, 18), local(11, 15, 9), 6 * HOUR],
    ["inside a weekend", local(11, 14), local(11, 16), 0],
    ["a usual week", local(11, 9), local(11, 16), 120 * HOUR],
    ["the day at the start of summer time", local(4, 23), local(4, 25), 47 * HOUR],
    ["the week at the start of summer time", local(4, 20), local(4, 27), 119 * HOUR],
    ["the day at the end of summer time", local(10, 29), local(10, 30), 25 * HOUR],
    ["the week at the end of summer time", local(10, 26), local(11, 2), 121 * HOUR],
    ["an end at the start", local(11, 11), local(11, 11), 0],
    ["an end before the start", local(11, 12), local(11, 11), 0]
  ];

  for (const [name, from, to, time] of cases) {
    await t.test(name, () => assert.equal(workdayTime(from, to), time));
  }
});

test("the moment after a workday time", async (t) => {
  const cases: [string, number, number, number][] = [
    ["on the same day", local(11, 11, 9), 8 * HOUR, local(11, 11, 17)],
    ["on the next day", local(11, 11, 9), DAY, local(11, 12, 9)],
    ["over a weekend", local(11, 13, 18), 8 * HOUR, local(11, 16, 2)],
    ["exactly at the start of a weekend", local(11, 13, 18), 6 * HOUR, local(11, 16)],
    ["just before a weekend", local(11, 13, 18), 6 * HOUR - 1, local(11, 14) - 1],
    ["from a moment in a weekend", local(11, 14, 15), 2 * HOUR, local(11, 16, 2)],
    ["no time, in a weekend", local(11, 14, 15), 0, local(11, 16)],
    ["over the start of summer time", local(4, 23), 48 * HOUR, local(4, 27, 1)],
    ["over the end of summer time", local(10, 29), 26 * HOUR, local(10, 30, 1)]
  ];

  for (const [name, from, ms, end] of cases) {
    await t.test(name, () => assert.equal(afterWorkdayTime(from, ms), end));
  }
});

test("the workday time until the moment after a workday time is that time", () => {
  for (const start of [local(4, 20), local(10, 26), local(11, 9)]) {
    for (let from = start; from < start + 7 * DAY; from += 5 * HOUR) {
      for (let ms = 0; ms <= 10 * DAY; ms += 7 * HOUR) {
        assert.equal(workdayTime(from, afterWorkdayTime(from, ms)), ms);
      }
    }
  }
});

test("a wrong or a far time comes to an end", () => {
  const now = local(11, 11);

  assert.equal(workdayTime(Number.NaN, now), 0);
  assert.equal(workdayTime(now, Number.NaN), 0);
  assert.ok(Number.isFinite(workdayTime(now, Infinity)));
  assert.ok(Number.isFinite(workdayTime(8.64e15 - DAY, 8.64e15)));
  for (const [from, ms] of [[Number.NaN, HOUR], [now, Number.NaN], [now, Infinity], [8.64e15, HOUR]] as const) {
    assert.equal(afterWorkdayTime(from, ms), Infinity);
  }
});

const text = (part: Part | null) => part?.runs.map((run) => run.text).join("");
const endOf = (part: Part | null) => text(part)?.split(" ends in ")[1] ?? null;
const seven = (percentUsed: number, reset: number): Limit => ({
  kind: "seven_day",
  percentUsed,
  resetsAt: new Date(reset).toISOString()
});
const week = (percentUsed: number, reset: number, now: number, workdays = true) =>
  limitPart(seven(percentUsed, reset), [], now, null, false, 0, workdays);

test("a normal workweek gives no warning", () => {
  const part = week(45, local(11, 16), local(11, 11, 12));

  assert.equal(part?.tone, "calm");
  assert.equal(text(part), "7d ▰▰▰▰▱▱▱▱ 45% 4d12h");
  assert.deepEqual(part?.runs.slice(1, 3), [
    { text: "▰▰▰▰", style: "good" },
    { text: "▱▱▱▱", style: "dim" }
  ]);
  assert.deepEqual(part?.extra, { text: " ~90% at reset", style: "dim" });

  const allDays = week(45, local(11, 16), local(11, 11, 12), false);
  assert.equal(allDays?.tone, "warn");
  assert.equal(endOf(allDays), "3d1h");
});

test("in a weekend only the time to the reset and the time to the end change", () => {
  const reset = local(11, 18);
  const cases: [number, string, number | null, string | undefined][] = [
    [50, "calm", null, " ~83% at reset"],
    [72, "warn", local(11, 17, 4), undefined],
    [80, "alert", local(11, 16, 18), undefined]
  ];

  for (const [percentUsed, tone, end, extra] of cases) {
    const still = (part: Part | null) => part?.runs.slice(0, end === null ? -1 : -2);
    const first = still(week(percentUsed, reset, local(11, 14)));
    for (let now = local(11, 14); now <= local(11, 16); now += HOUR) {
      const part = week(percentUsed, reset, now);
      const found = limitEnd(seven(percentUsed, reset), [], now, true);

      assert.equal(part?.tone, tone);
      assert.equal(part?.extra?.text, extra);
      assert.deepEqual(still(part), first);
      assert.equal(found && now + found.endsIn, end);
    }
  }
});

test("a share that rises on a Sunday changes the bar and the colour", () => {
  const parts = [50, 72, 80].map((percentUsed) => week(percentUsed, local(11, 18), local(11, 15, 12)));

  assert.deepEqual(parts.map((part) => part?.tone), ["calm", "warn", "alert"]);
  assert.deepEqual(parts.map(text), [
    "7d ▰▰▰▰▱▱▱▱ 50% 2d12h",
    "7d ▰▰▰▰▰▰▱▱ 72% 2d12h ends in 1d16h",
    "7d ▰▰▰▰▰▰▱▱ 80% 2d12h ends in 1d6h"
  ]);
});

test("the forecast with workdays", async (t) => {
  const reset = local(11, 16);
  const midweek = local(11, 18);
  const cases: [string, number, number, number, string, string | null, string | undefined][] = [
    ["30% at one full workday", 30, reset, local(11, 10), "warn", "2d8h", undefined],
    ["30% one minute before", 30, reset, local(11, 9, 23, 59), "calm", null, undefined],
    ["15% at one full workday", 15, reset, local(11, 10), "calm", null, " ~75% at reset"],
    ["15% one minute before", 15, reset, local(11, 9, 23, 59), "calm", null, undefined],
    ["14.9% at one full workday", 14.9, reset, local(11, 10), "calm", null, undefined],
    ["50% at one tenth of the window", 50, reset, local(11, 9, 12), "alert", "12h", undefined],
    ["50% one minute before", 50, reset, local(11, 9, 11, 59), "calm", null, undefined],
    ["an early end in 24 hours", 40, reset, local(11, 9, 16), "alert", "1d", undefined],
    ["an early end just after 24 hours", 40, reset, local(11, 9, 16, 1), "calm", null, undefined],
    ["50% at one tenth of a week of 119 hours", 50, local(4, 27), local(4, 20, 11, 54), "alert", "11h54m", undefined],
    ["50% one minute before that", 50, local(4, 27), local(4, 20, 11, 53), "calm", null, undefined],
    ["Friday evening with an end on Monday", 90, local(11, 17, 18), local(11, 13, 18), "alert", "2d8h", undefined],
    ["an end exactly at the start of a weekend", 75, midweek, local(11, 13, 6), "alert", "2d18h", undefined],
    ["an end that moves to the reset", 90, reset, local(11, 13, 12), "warn", null, undefined],
    ["an end that moves past the reset", 90, local(11, 15, 12), local(11, 13, 12), "warn", null, undefined],
    ["an end just before the weekend of the reset", 91, reset, local(11, 13, 12), "alert", "10h40m", undefined],
    ["a limit that is reached", 100, midweek, local(11, 14), "alert", null, undefined]
  ];

  for (const [name, percentUsed, resetsAt, now, tone, end, extra] of cases) {
    await t.test(name, () => {
      const part = week(percentUsed, resetsAt, now);

      assert.equal(part?.tone, tone);
      assert.equal(endOf(part), end);
      assert.equal(part?.extra?.text, extra);
    });
  }
});

test("an end at the start of a weekend moves also when its time is not a whole number", () => {
  // The exact time is the rest of Friday, and the calculated one is a little less.
  const part = week(95.2, local(11, 15, 12), local(11, 13, 18, 14) + 24_000);

  assert.equal(part?.tone, "warn");
  assert.equal(endOf(part), null);
});

test("of a window that starts in the middle of a day only the rest of that day counts", () => {
  const reset = local(11, 18, 15);

  assert.equal(week(30, reset, local(11, 12, 14, 59))?.tone, "calm");
  assert.equal(endOf(week(30, reset, local(11, 12, 15))), "4d8h");
  assert.deepEqual(week(0, reset, local(11, 12, 15))?.runs[1], { text: "▱▱", style: "good" });
});

test("before its first workday a window has only its share", () => {
  // The second reset is more than 7 days away, as with a wrong clock.
  for (const [reset, now] of [[local(11, 14, 12), local(11, 8, 23)], [local(11, 25), local(11, 11)]] as const) {
    const part = week(40, reset, now);
    assert.equal(part?.tone, "calm");
    assert.deepEqual(part?.runs.slice(1, 3), [
      { text: "▰▰▰", style: "good" },
      { text: "▱▱▱▱▱", style: "dim" }
    ]);
    assert.equal(endOf(part), null);
    assert.equal(part?.extra, undefined);
    assert.equal(week(90, reset, now)?.tone, "warn");
    assert.equal(week(100, reset, now)?.tone, "alert");
  }
});

test("a window that resets in a weekend goes at its reset", () => {
  const reset = local(11, 14, 12);

  assert.equal(text(week(40, reset, reset - MINUTE)), "7d ▰▰▰▱▱▱▱▱ 40% 1m");
  assert.equal(week(40, reset, reset), null);
});

test("the days of the changes of summer time count with their real length", () => {
  const passed = (reset: number, now: number) => week(0, reset, now)?.runs.find((run) => run.style === "good")?.text.length;

  // The bar gets its next cell at 4.5 eighths of 119 hours, and at 7.5 eighths of 120 hours with a day of 25.
  assert.deepEqual([passed(local(4, 27), local(4, 22, 18)), passed(local(4, 27), local(4, 22, 19))], [4, 5]);
  const autumn = local(10, 30, 12);
  assert.deepEqual([passed(autumn, local(10, 30, 4, 29)), passed(autumn, local(10, 30, 4, 30))], [7, 8]);

  // The window starts with the day of the change: 24 hours end on the next workday, or one hour before midnight.
  const starts: [number, number][] = [[local(5, 1, 1), local(4, 27, 1)], [local(11, 4, 23), local(10, 30) - HOUR]];
  for (const [reset, start] of starts) {
    assert.equal(week(30, reset, start - MINUTE)?.tone, "calm");
    assert.equal(week(30, reset, start)?.tone, "warn");
  }

  const ends: [number, number, number, number][] = [
    [25, local(4, 29), local(4, 23), local(4, 28, 4)],
    [47, local(11, 2), local(10, 28), local(10, 30, 4)]
  ];
  for (const [percentUsed, reset, now, end] of ends) {
    assert.equal(now + (limitEnd(seven(percentUsed, reset), [], now, true)?.endsIn ?? 0), end);
  }
});

test("no figure is wrong at any time of a window", () => {
  for (let reset = local(11, 9); reset < local(11, 16); reset += 6 * HOUR) {
    for (let now = reset - 8 * DAY; now < reset; now += 3 * HOUR) {
      for (const percentUsed of [0, 5, 50, 99.9, 100]) {
        const part = week(percentUsed, reset, now);
        assert.doesNotMatch(`${text(part)}${part?.extra?.text}`, /NaN|Infinity/);
        assert.match(text(part) ?? "", /^7d [▰▱]{8} /);
      }
    }
  }
});

test("a limit with no reset time is the same with workdays", () => {
  for (const resetsAt of [undefined, "soon"]) {
    const limit = { kind: "seven_day", percentUsed: 60, resetsAt };
    assert.deepEqual(limitPart(limit, [], local(11, 11), null, false, 0, true), limitPart(limit, [], local(11, 11)));
  }
});

test("the 5-hour limit is the same with workdays, also in a weekend", () => {
  for (const now of [local(11, 11, 12), local(11, 14, 12), local(11, 15, 23)]) {
    const resetsAt = new Date(now + 2.5 * HOUR).toISOString();
    const recent = [{ at: now - 15 * MINUTE, percentUsed: 35, resetsAt }, { at: now, percentUsed: 47, resetsAt }];
    for (const percentUsed of [20, 47, 60, 90, 100]) {
      const limit = { kind: "five_hour", percentUsed, resetsAt };
      assert.deepEqual(limitPart(limit, recent, now, null, false, 0, true), limitPart(limit, recent, now));
      assert.deepEqual(limitEnd(limit, recent, now, true), limitEnd(limit, recent, now));
    }
  }
});
