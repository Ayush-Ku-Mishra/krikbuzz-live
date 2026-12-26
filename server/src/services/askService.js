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

// Common questions are matched here, so they cost no AI calls
function matchRules(question) {
  const q = question.toLowerCase();

  // Too specific or not about stored facts: leave these to the AI
  if (
    /\b(will|predict|should|think|over|innings|last|previous|yesterday|conceded)\b/.test(
      q,
    )
  )
    return null;

  const player = q.match(/\b(mm|dd) player (\d{1,2})\b/);

  if (player) {
    return /\bruns?\b|\bscored?\b/.test(q) && !/six|four|wicket|ball/.test(q)
      ? {
          intent: "batter_runs",
          player: `${player[1].toUpperCase()} Player ${player[2]}`,
        }
      : null;
  }

  if (/(most|highest) runs|top scorer|highest scorer|scored the most/.test(q))
    return { intent: "top_scorer" };

  if (/most wickets|top wicket/.test(q)) return { intent: "top_wicket_taker" };

  if (/what('s| is) the (current )?score|current score/.test(q))
    return { intent: "score" };

  const boundary = q.match(/how many (sixes|fours)/);

  if (boundary) return { intent: boundary[1] };

  return null;
}

export async function classify(question) {
  const matched = matchRules(question);

  // If JavaScript recognizes the question, don't call Gemini
  if (matched) return matched;

  // Otherwise, ask Gemini to classify the question
  try {
    const reply = await askAI(
      `Classify a cricket question. Reply as JSON {"intent": "...", "player": "..."}. Intents: ${INTENTS.join(", ")}. Use unknown for predictions, opinions, other matches or anything else. player is the full name (like "MM Player 3") only for batter_runs.`,
      question,
      true,
    );

    const { intent, player } = JSON.parse(reply);

    return {
      intent: INTENTS.includes(intent) ? intent : "unknown",
      player,
    };
  } catch (error) {
    console.warn("Ask:", error.message);
    return { intent: "unknown" };
  }
}

function leaders(balls, key, value) {
  const totals = {};

  for (const b of balls) {
    totals[b[key]] = (totals[b[key]] || 0) + value(b);
  }

  const best = Math.max(0, ...Object.values(totals));

  return {
    best,
    names: Object.keys(totals)
      .filter((n) => best && totals[n] === best)
      .join(", "),
  };
}

// Every number here comes from stored balls, never from the AI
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

    if (faced.length) {
      return `${faced[0].batter} has scored ${faced.reduce((sum, b) => sum + b.runs, 0)} runs in this match.`;
    }
  }

  if (intent === "sixes" || intent === "fours") {
    const runs = intent === "sixes" ? 6 : 4;

    return `There have been ${balls.filter((b) => b.runs === runs).length} ${intent} in this match.`;
  }

  return "Sorry, I can't answer that from this match's data.";
}
