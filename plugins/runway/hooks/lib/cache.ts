import { count, isNumber, span } from "./format";
import { LONG_LIFE, SHORT_LIFE } from "./view";
import type { CacheReading, Part, Run } from "./view";

const LABEL: Run = { text: "cache ", style: "label" };

export type CacheFacts = {
  now: number;
  life: number | null;
  isSubscription: boolean;
  model: string | null;
  isWorking: boolean;
  tokens: number | null;
};

export function cachePart(cache: CacheReading | null, isCompacted: boolean, facts: CacheFacts): Part | null {
  if (isCompacted) {
    return { id: "cache", tone: "calm", runs: [LABEL, { text: "compacted", style: "dim" }] };
  }
  if (!cache || !isNumber(cache.at)) {
    return null;
  }
  // Each request of a running turn renews the cache.
  if (facts.isWorking) {
    return { id: "cache", tone: "calm", runs: [LABEL, { text: "warm", style: "plain" }] };
  }

  const rewrite = isNumber(facts.tokens) && facts.tokens > 0 ? ` · ${count(facts.tokens)} to rewrite` : "";
  if (facts.model && cache.model && facts.model !== cache.model) {
    return { id: "cache", tone: "warn", runs: [{ text: `cache: model changed${rewrite}`, style: "warn" }] };
  }

  // With no life reported yet, the usual one of the account: one hour with a subscription, five
  // minutes with an API key.
  const life = facts.life ?? (facts.isSubscription ? LONG_LIFE : SHORT_LIFE);
  const left = cache.at + life - facts.now;

  if (left <= 0) {
    return { id: "cache", tone: "alert", runs: [{ text: `cache cold${rewrite}`, style: "alert" }] };
  }

  const isSoon = left <= life / 6;
  const runs: Run[] = isSoon
    ? [{ text: `cache ${span(left)}`, style: "warn" }]
    : [LABEL, { text: span(left), style: "plain" }];

  const total = cache.read + cache.written + cache.fresh;
  if (total > 0 && cache.read / total < 0.9) {
    runs.push({ text: ` · ${Math.round((cache.read / total) * 100)}% read`, style: "dim" });
  }

  return { id: "cache", tone: isSoon ? "warn" : "calm", runs };
}
