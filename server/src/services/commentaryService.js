import Ball from "../models/Ball.js";
import { askAI } from "./aiService.js";
import { broadcast, hasWatchers } from "../sockets/hub.js";

const BATCH_SIZE = 10;
const DAILY_LIMIT = 300; // leaves the rest of the quota for Ask and moderation

let queue = [];
let pausedUntil = 0;
let day = "";
let calls = 0;

const describe = (b) =>
  b.isWicket
    ? "wicket"
    : b.extraType
      ? `${b.extraType}, ${b.extras} extra`
      : `${b.runs} runs`;

function canUseAI(matchId) {
  // Gemini's daily quota resets at midnight Pacific time
  const today = new Date().toLocaleDateString("en-US", {
    timeZone: "America/Los_Angeles",
  });
  if (today !== day) [day, calls] = [today, 0];
  return (
    hasWatchers(matchId) && Date.now() > pausedUntil && calls < DAILY_LIMIT
  );
}

async function save(ball, line) {
  let text = `${ball.bowler} to ${ball.batter}: ${describe(ball)}.`;
  let source = "template";

  // Reject any number that isn't part of a player's name.
  if (
    typeof line === "string" &&
    !/\d/.test(line.replaceAll(ball.bowler, "").replaceAll(ball.batter, ""))
  ) {
    [text, source] = [line, "ai"];
  }

  await Ball.updateOne(
    { _id: ball._id },
    { commentary: text, commentarySource: source },
  );
  broadcast(ball.matchId, { type: "commentary", ballSeq: ball.seq, text });
}

export async function addCommentary(ball) {
  queue.push(ball);
  const useAI = canUseAI(ball.matchId);
  if (useAI && queue.length < BATCH_SIZE) return;

  const batch = queue;
  queue = [];
  let lines = [];

  if (useAI) {
    calls++;
    try {
      const reply = await askAI(
        "For each ball, write one short, lively cricket commentary line using only its data. Invent nothing. Write no numbers. Reply as a JSON array of strings in the same order.",
        JSON.stringify(
          batch.map((b) => ({
            bowler: b.bowler,
            batter: b.batter,
            result: describe(b),
          })),
        ),
        true,
        20000,
      );
      const parsed = JSON.parse(
        reply
          .replace(/^```(?:json)?\s*/i, "")
          .replace(/\s*```$/, "")
          .trim(),
      );
      if (Array.isArray(parsed) && parsed.length === batch.length)
        lines = parsed;
    } catch (error) {
      console.warn("Commentary:", error.message);
      if (error.message.includes("429")) pausedUntil = Date.now() + 10 * 60000;
    }
  }

  for (const [i, b] of batch.entries()) await save(b, lines[i]);
}
