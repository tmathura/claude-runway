import { isNumber, money } from "./format";
import type { Agents, LastTurn, Part, Run } from "./view";

export function costPart(usd: number | null, last: LastTurn | null, isSubscription: boolean): Part | null {
  if (!isNumber(usd) || usd <= 0) {
    return null;
  }

  // On a subscription the figure is what the API would charge, not a bill.
  const runs: Run[] = [{ text: `${isSubscription ? "≈ " : ""}${money(usd)}`, style: "quiet" }];

  const added: string[] = [];
  const details: string[] = [];
  if (last && isNumber(last.usd) && last.usd >= 0.005) {
    const figure = `+${money(last.usd)}`;
    added.push(figure);
    details.push(`${figure}: ${isSubscription ? "what the API would charge for" : "the cost of"} the last prompt`);
  }
  if (last && isNumber(last.fiveHourPoints) && last.fiveHourPoints >= 0.1) {
    const figure = `+${last.fiveHourPoints.toFixed(1)}% 5h`;
    added.push(figure);
    details.push(
      `${figure}: how far the 5-hour limit moved since the end of an earlier prompt, with the use of other sessions`
    );
  }
  if (added.length === 0) {
    return { id: "cost", tone: "calm", runs };
  }

  runs.push({ text: ` (${added.join(" · ")})`, style: "dim" });
  return { id: "cost", tone: "calm", runs, details };
}

export function agentsPart(agents: Agents): Part | null {
  if (!isNumber(agents.running) || agents.running <= 0) {
    return null;
  }

  const runs: Run[] = [
    { text: `${agents.running} ${agents.running === 1 ? "agent" : "agents"} running`, style: "plain" }
  ];
  if (isNumber(agents.total) && agents.total > agents.running) {
    runs.push({ text: ` · ${agents.total} total`, style: "dim" });
  }

  return { id: "agents", tone: "calm", runs };
}
