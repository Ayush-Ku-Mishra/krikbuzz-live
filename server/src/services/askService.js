import { askAI } from "./aiService.js";

const INTENTS = [
  "score",
  "top_scorer",
  "top_wicket_taker",
  "batter_runs",
  "sixes",
  "fours",
  "unknown",
];

export async function classify(question) {
  try {
    const reply = await askAI(
      `Classify a cricket question. Reply as JSON {"intent": "...", "player": "..."}. Intents: ${INTENTS.join(", ")}. Use unknown for predictions, opinions, other matches or anything else. player is the full name (like "MM Player 3") only for batter_runs.`,
      question,
      true,
    );
    const { intent, player } = JSON.parse(reply);
    return { intent: INTENTS.includes(intent) ? intent : "unknown", player };
  } catch {
    const q = question.toLowerCase();
    if (q.includes("top scorer")) return { intent: "top_scorer" };
    if (q.includes("most wickets")) return { intent: "top_wicket_taker" };
    if (q.includes("what is the score")) return { intent: "score" };
    return { intent: "unknown" };
  }
}

function leaders(balls, key, value) {
  const totals = {};
  for (const b of balls) totals[b[key]] = (totals[b[key]] || 0) + value(b);
  const best = Math.max(0, ...Object.values(totals));
  return {
    best,
    names: Object.keys(totals)
      .filter((n) => best && totals[n] === best)
      .join(", "),
  };
}

// every number here comes from stored balls, never from the AI
export function buildAnswer(intent, player, balls) {
  const last = balls.at(-1);
  if (intent === "score")
    return `${last.battingTeam} are ${last.score}/${last.wickets} after ${Math.floor(last.legalBalls / 6)}.${last.legalBalls % 6} overs.`;
  if (intent === "top_scorer") {
    const { best, names } = leaders(balls, "batter", (b) => b.runs);
    return best
      ? `Top scorer in this match: ${names}, with ${best} runs.`
      : "No runs off the bat yet.";
  }
  if (intent === "top_wicket_taker") {
    const { best, names } = leaders(balls, "bowler", (b) =>
      b.isWicket ? 1 : 0,
    );
    return best
      ? `Most wickets in this match: ${names}, with ${best}.`
      : "No wickets yet.";
  }
  if (intent === "batter_runs") {
    const faced = balls.filter(
      (b) => b.batter.toLowerCase() === String(player).toLowerCase(),
    );
    if (faced.length)
      return `${faced[0].batter} has scored ${faced.reduce((sum, b) => sum + b.runs, 0)} runs in this match.`;
  }
  if (intent === "sixes" || intent === "fours") {
    const runs = intent === "sixes" ? 6 : 4;
    return `There have been ${balls.filter((b) => b.runs === runs).length} ${intent} in this match.`;
  }
  return "Sorry, I can't answer that from this match's data.";
}
