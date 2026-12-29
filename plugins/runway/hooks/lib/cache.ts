import { clock, count, isNumber, span } from "./format";
import { LONG_LIFE, SHORT_LIFE } from "./view";
import type { CacheReading, Part, Run } from "./view";

const LABEL: Run = { text: "cache ", style: "label" };

// Not /compact: with a cold cache it reads the whole context again, so it does not avoid the cost.
const HINT: Run = { text: " · new task? /clear", style: "dim" };
const HINT_FROM = 100_000;

export type CacheFacts = {
  now: number;
  life: number | null;
  isSubscription: boolean;
  model: string | null;
  isWorking: boolean;
  tokens: number | null;
};

export function cacheState(cache: CacheReading, { now, life, isSubscription, model }: CacheFacts) {
  // With no life reported yet, the usual one of the account: one hour with a subscription, five
  // minutes with an API key.
  const usual = life ?? (isSubscription ? LONG_LIFE : SHORT_LIFE);
  return {
    isChanged: Boolean(model && cache.model) && model !== cache.model,
    life: usual,
    left: cache.at + usual - now
  };
}

export function cachePart(cache: CacheReading | null, isCompacted: boolean, facts: CacheFacts): Part | null {
  if (isCompacted) {
    return { id: "cache", tone: "calm", runs: [LABEL, { text: "compacted", style: "dim" }] };
  }
  if (!cache || !isNumber(cache.at)) {
    return null;
  }

  const { isChanged, life, left } = cacheState(cache, facts);
  const total = cache.read + cache.written + cache.fresh;
  const share = total > 0 ? cache.read / total : null;
  // After a change of the model, the last count is about the cache of the model before.
  const lastCount =
    share === null || isChanged ? [] : [`At the last count, ${Math.round(share * 100)}% came from the cache`];
  const withDetails = (part: Part): Part => (lastCount.length > 0 ? { ...part, details: lastCount } : part);

  // Each request of a running turn renews the cache.
  if (facts.isWorking) {
    return withDetails({ id: "cache", tone: "calm", runs: [LABEL, { text: "warm", style: "plain" }] });
  }

  const rewrite = isNumber(facts.tokens) && facts.tokens > 0 ? ` · ${count(facts.tokens)} to rewrite` : "";
  if (isChanged) {
    return { id: "cache", tone: "warn", runs: [{ text: `cache: model changed${rewrite}`, style: "warn" }] };
  }

  if (left <= 0) {
    const cold: Part = { id: "cache", tone: "alert", runs: [{ text: `cache cold${rewrite}`, style: "alert" }] };
    return withDetails(isNumber(facts.tokens) && facts.tokens >= HINT_FROM ? { ...cold, extra: HINT } : cold);
  }

  const isSoon = left <= life / 6;
  const runs: Run[] = isSoon
    ? [{ text: `cache ${span(left)}`, style: "warn" }]
    : [LABEL, { text: span(left), style: "plain" }];

  if (share !== null && share < 0.9) {
    runs.push({ text: ` · ${Math.round(share * 100)}% read`, style: "dim" });
  }

  const details = [`Goes cold at ${clock(cache.at + life, facts.now)}`, ...lastCount];
  return { id: "cache", tone: isSoon ? "warn" : "calm", runs, details };
}
