// Ends the loop also for a time that is far away or not a number.
const MAX_DAYS = 366;

function* workdaysFrom(from: number) {
  const first = new Date(from);
  // A day at a change of summer time does not have 24 hours, so each day ends at the next local midnight.
  const midnight = (day: number) => new Date(first.getFullYear(), first.getMonth(), first.getDate() + day);
  for (let day = 0; day < MAX_DAYS; day += 1) {
    const start = midnight(day);
    if (start.getDay() !== 0 && start.getDay() !== 6) {
      yield { start: Math.max(from, start.getTime()), end: midnight(day + 1).getTime() };
    }
  }
}

export function workdayTime(from: number, to: number): number {
  let time = 0;
  for (const { start, end } of workdaysFrom(from)) {
    if (!(start < to)) {
      break;
    }
    time += Math.min(end, to) - start;
  }
  return time;
}

// A time that is over at the start of a weekend ends on Monday.
export function afterWorkdayTime(from: number, ms: number): number {
  // A calculated time can be a little less than the rest of a Friday.
  let rest = Math.round(ms);
  for (const { start, end } of workdaysFrom(from)) {
    if (rest < end - start) {
      return start + rest;
    }
    rest -= end - start;
  }
  return Infinity;
}
