import Ball from "../models/Ball.js";
import { askAI } from "./aiService.js";
import { broadcast, hasWatchers } from "../sockets/hub.js";

let queue = [];
let pausedUntil = 0;

const describe = (b) =>
  b.isWicket
    ? "wicket"
    : b.extraType
      ? `${b.extraType}, ${b.extras} extra`
      : `${b.runs} runs`;

export async function addCommentary(ball) {
  queue.push(ball);
  if (queue.length < 5) return;

  const batch = queue;
  queue = [];

  let lines = [];

  if (hasWatchers(ball.matchId) && Date.now() > pausedUntil) {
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
      );

      const cleaned = reply
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "")
        .replace(/^\[json\s*/i, "")
        .trim();

      const parsed = JSON.parse(cleaned);

      if (Array.isArray(parsed) && parsed.length === batch.length) {
        lines = parsed;
      }
    } catch (error) {
      console.warn("Commentary:", error.message);

      if (error.message.includes("429")) {
        pausedUntil = Date.now() + 60000;
      }
    }
  }

  for (const [i, b] of batch.entries()) {
    let text = `${b.bowler} to ${b.batter}: ${describe(b)}.`;
    let source = "template";

    const line = lines[i];

    // Reject any number that isn't part of a player's name.
    if (
      typeof line === "string" &&
      !/\d/.test(line.replaceAll(b.bowler, "").replaceAll(b.batter, ""))
    ) {
      [text, source] = [line, "ai"];
    }

    await Ball.updateOne(
      { _id: b._id },
      { commentary: text, commentarySource: source },
    );

    broadcast(b.matchId, {
      type: "commentary",
      ballSeq: b.seq,
      text,
    });
  }
}
