// Wait until every online reviewer has finished with one PR head.
// Usage: node poll-reviews.mjs <head sha> <pr> [tries=60] [intervalSec=30]
//   [--no-copilot | [--no-coderabbit] [--requested-at <YYYY-MM-DDTHH:MM:SSZ>]]
// Exit 0: all reviewers done. Exit 1: timed out (prints who is still pending).
// Exit 2: bad arguments (prints the usage line), or gh failed (prints "gh failed" and the last error).
//   A failed check is tried again at the next interval and counts as a try. The poll ends when a check
//   fails 10 minutes or more after the first failure in a row, or when the last try fails. A gh call
//   that takes more than 120 seconds is cut off (ETIMEDOUT) and counts as failed.
// Exit 4: Copilot dropped its request (prints the request time): 2 minutes after this poll started, or
//   after the time of --requested-at, the PR timeline has no copilot_work_started event since the
//   request. Ends the poll at once.
// --no-copilot: wait for CodeRabbit only (after Copilot dropped a second request for this head).
// --no-coderabbit: wait for Copilot only (when CodeRabbit is rate-limited for this head).
// --requested-at: the UTC time just before Copilot was asked again for the same head. A dropped second
//   request leaves no event, so without this time the start of the first request still counts. Only this
//   time is then the request time.
//   Limit: it is a local time and GitHub's events are not, so the local clock must be right to some seconds.
//
// Reviewers (keep in step with the online table of "Reviewers" in REFERENCE.md):
// - copilot: done when it has a review on the head SHA. Its request time is the later of its newest
//   review_requested event and the head's first check suite (made at the push), because a dropped
//   request leaves no event. Both are GitHub times; the 2-minute window uses only the local clock.
//   With --requested-at, neither is used.
//   Limits: copilot_work_started names no head, so a late start of an earlier push's review counts
//   as a start (the poll then times out, as before). A head whose first check suite comes after
//   Copilot's start gives a false drop.
// - coderabbit: done when it has a review on the head SHA, or, when its reviews are paused, when it
//   posted "Review finished" after this script started and is no longer "Currently processing", or when
//   its commit status on the head SHA is "success", or its "CodeRabbit" check run on the head SHA is
//   "success" with a summary that starts "Result: Success - Review completed" (a review with no
//   findings posts no review) or "Result: Success - Prior review carried forward" (a push that
//   changed no file). No path counts while a CodeRabbit comment says "Currently
//   processing". A paused or limited status or run never counts. A "Review finished"
//   from before this poll started does not count, also when an earlier poll for the same head saw
//   none. reviewers/coderabbit.md gives triggers and where findings live.
//   Limits: a success on the head counts also while a re-run of the same head is going, and a status
//   that skipped the review for another reason than a pause or a limit counts too.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repo = "repos/tmathura/claude-runway";
const DROP_GRACE_MS = 120_000;
const GH_OUTAGE_MS = 600_000;
const GH_TIMEOUT_MS = 120_000;
const USAGE =
  "usage: node poll-reviews.mjs <40-character head sha> <pr number> [tries] [intervalSec] [--no-copilot | [--no-coderabbit] [--requested-at <YYYY-MM-DDTHH:MM:SSZ>]]";

// Exact bot logins, so a look-alike account cannot end the wait. The REST API may add "[bot]".
const isCopilot = (login) => /^copilot-pull-request-reviewer(\[bot\])?$/.test(login);
const isCodeRabbit = (login) => /^coderabbitai(\[bot\])?$/.test(login);
const time = (value) => Date.parse(value ?? "");
// A paused or limited CodeRabbit also reports success; that is not a review of the head. Its status
// says "rate limited" and its comment "Review limit reached"; a check run's words are not known.
const NOT_REVIEWED = /paused|rate limit|limit reached/i;

// `gh api --paginate --slurp` prints one entry per page; a check-suites or check-runs page wraps its list.
function items(pages) {
  return pages.flatMap((page) => (Array.isArray(page) ? page : (page?.check_suites ?? page?.check_runs ?? [])));
}

// Date.parse moves a day that does not exist to the next month, so the time must also read back the same.
function parseUtc(value) {
  const ms = time(value);
  return Number.isFinite(ms) && new Date(ms).toISOString() === value.replace(/Z$/, ".000Z") ? ms : undefined;
}

export function parseArgs(argv) {
  const noCopilot = argv.indexOf("--no-copilot");
  const noCodeRabbit = argv.indexOf("--no-coderabbit");
  const requestedAtFlag = argv.indexOf("--requested-at");
  const hasRequestedAt = requestedAtFlag !== -1;
  const requestedAt = hasRequestedAt ? parseUtc(argv[requestedAtFlag + 1]) : undefined;
  const [rawSha = "", pr = "", tries = "60", intervalSec = "30", ...extra] = argv.filter(
    (arg, index) =>
      arg !== "--no-copilot" &&
      arg !== "--no-coderabbit" &&
      !(hasRequestedAt && (index === requestedAtFlag || index === requestedAtFlag + 1))
  );
  const positive = /^[1-9]\d*$/;
  // A short SHA never matches a review's commit_id, so the poll would wait until it timed out.
  if (
    [noCopilot, noCodeRabbit, requestedAtFlag].some((flag) => flag !== -1 && flag < 2) ||
    // Both together would wait for nobody.
    (noCopilot !== -1 && noCodeRabbit !== -1) ||
    (hasRequestedAt && (requestedAt === undefined || noCopilot !== -1)) ||
    extra.length > 0 ||
    !/^[0-9a-f]{40}$/i.test(rawSha) ||
    ![pr, tries, intervalSec].every((value) => positive.test(value))
  ) {
    return null;
  }
  return {
    sha: rawSha.toLowerCase(),
    pr,
    tries: Number(tries),
    intervalMs: Number(intervalSec) * 1000,
    skipCopilot: noCopilot !== -1,
    ...(noCodeRabbit !== -1 && { skipCodeRabbit: true }),
    ...(hasRequestedAt && { requestedAt })
  };
}

// SIGKILL, because a process that hangs can ignore a polite stop.
export function callGh(args, command = "gh", timeout = GH_TIMEOUT_MS) {
  return execFileSync(command, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout, killSignal: "SIGKILL" });
}

export async function pollReviews({
  sha,
  pr,
  tries,
  intervalMs,
  skipCopilot = false,
  skipCodeRabbit = false,
  requestedAt,
  ghPages,
  now = Date.now,
  sleep,
  dropGraceMs = DROP_GRACE_MS
}) {
  const startedAt = now();
  const read = (path) => items(ghPages(`${repo}/${path}`));
  const windowStart = requestedAt ?? startedAt;
  let pushedAt;
  let copilotStarted = false;

  const reviewers = {
    // A deleted account leaves `user: null`; its login is then undefined and matches no reviewer.
    copilot: (reviews) => reviews.some((r) => isCopilot(r.user?.login) && r.commit_id === sha),
    coderabbit: (reviews, comments, statuses, runs) => {
      const mine = comments.filter((c) => isCodeRabbit(c.user?.login));
      if (mine.some((c) => /Currently processing/.test(c.body))) {
        return false;
      }
      const reviewedHead = reviews.some((r) => isCodeRabbit(r.user?.login) && r.commit_id === sha);
      const finishedSince = mine.some(
        (c) => time(c.updated_at) > startedAt && /Review finished|Review completed/.test(c.body)
      );
      // A review with no findings posts no review object, only a commit status or a check run on the head.
      const headStatusDone = statuses.some(
        (s) => isCodeRabbit(s.creator?.login) && s.state === "success" && !NOT_REVIEWED.test(s.description ?? "")
      );
      // A run also ends with success when it skipped the review, so only the summary text of a real
      // clean review, or of an earlier review that still holds for the head, counts.
      const headRunDone = runs.some(
        (run) =>
          run.app?.slug === "coderabbitai" &&
          run.name === "CodeRabbit" &&
          run.status === "completed" &&
          run.conclusion === "success" &&
          /^Result: Success - (Review completed|Prior review carried forward)\b/.test(run.output?.summary ?? "") &&
          !NOT_REVIEWED.test(`${run.output?.title ?? ""} ${run.output?.summary ?? ""}`)
      );
      return reviewedHead || finishedSince || headStatusDone || headRunDone;
    }
  };
  if (skipCopilot) {
    delete reviewers.copilot;
  }
  if (skipCodeRabbit) {
    delete reviewers.coderabbit;
  }

  let pending = Object.keys(reviewers);
  // Returns the result that ends the poll, or undefined to go on. Throws when a read fails.
  const check = (attempt) => {
    const allDone = { code: 0, message: `all reviewers done after ${attempt} check(s)` };
    const reviews = read(`pulls/${pr}/reviews`);
    let comments = [];
    let statuses = [];
    let runs = [];
    // Only CodeRabbit's rule uses these.
    if (!skipCodeRabbit) {
      comments = read(`issues/${pr}/comments`);
      statuses = read(`commits/${sha}/statuses`);
      runs = read(`commits/${sha}/check-runs`);
    }
    const stillPending = (names, latestReviews) =>
      names.filter((name) => !reviewers[name](latestReviews, comments, statuses, runs));
    pending = stillPending(Object.keys(reviewers), reviews);
    if (pending.length === 0) {
      return allDone;
    }
    // The timeline is long and paged; read it only when a drop could be reported, until a start shows.
    if (pending.includes("copilot") && !copilotStarted && now() - windowStart >= dropGraceMs) {
      const timeline = read(`issues/${pr}/timeline`);
      // Suites do not change once made; an empty read is asked again on the next check.
      if (requestedAt === undefined && pushedAt === undefined) {
        const suiteTimes = read(`commits/${sha}/check-suites`)
          .map((s) => time(s.created_at))
          .filter(Number.isFinite);
        pushedAt = suiteTimes.length > 0 ? Math.min(...suiteTimes) : undefined;
      }
      const requestTimes = timeline
        .filter((e) => e.event === "review_requested" && e.requested_reviewer?.login === "Copilot")
        .map((e) => time(e.created_at))
        .filter(Number.isFinite);
      // A check suite made late could hide a good start, so a given time is used alone.
      const requestTime = requestedAt ?? Math.max(pushedAt ?? -Infinity, ...requestTimes);
      const started = timeline.some((e) => e.event === "copilot_work_started" && time(e.created_at) >= requestTime);
      if (!started) {
        // The review of the first request can land while this check reads, and CodeRabbit's too.
        if (requestedAt !== undefined) {
          pending = stillPending(pending, read(`pulls/${pr}/reviews`));
          if (!pending.includes("copilot")) {
            return pending.length === 0 ? allDone : undefined;
          }
        }
        const at = Number.isFinite(requestTime) ? new Date(requestTime).toISOString() : "an unknown time";
        return { code: 4, message: `copilot dropped the request made at ${at}: no copilot_work_started since then` };
      }
      // Without the push time, the start may be an earlier push's; read again until a suite shows.
      copilotStarted = requestedAt !== undefined || pushedAt !== undefined;
    }
    return undefined;
  };

  let failingSince;
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    try {
      const result = check(attempt);
      if (result) {
        return result;
      }
      failingSince = undefined;
    } catch (error) {
      failingSince ??= now();
      if (attempt === tries || now() - failingSince >= GH_OUTAGE_MS) {
        return { code: 2, message: `gh failed: ${error.message}` };
      }
    }
    if (attempt < tries) {
      await sleep(intervalMs);
    }
  }
  return { code: 1, message: `timed out; still pending: ${pending.join(", ")}` };
}

const entry = process.argv[1];
if (entry && fs.realpathSync(entry) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  const options = parseArgs(process.argv.slice(2));
  if (!options) {
    console.error(USAGE);
    process.exit(2);
  }
  const result = await pollReviews({
    ...options,
    ghPages: (path) => JSON.parse(callGh(["api", path, "--paginate", "--slurp"])),
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  });
  (result.code === 2 ? console.error : console.log)(result.message);
  process.exit(result.code);
}
