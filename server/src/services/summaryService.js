import Ball from "../models/Ball.js";
import Match from "../models/Match.js";
import { askAI } from "./aiService.js";
import { hasWatchers } from "../sockets/hub.js";

const top = (totals) => Object.entries(totals).sort((a, b) => b[1] - a[1])[0];

export async function summarizeInnings({ matchId, gameNo, innings }) {
  const balls = await Ball.find({ matchId, gameNo, innings })
    .sort({ seq: 1 })
    .lean();
  if (!balls.length) return;

  const last = balls.at(-1);
  const runs = {};
  const wickets = {};
  for (const b of balls) {
    runs[b.batter] = (runs[b.batter] || 0) + b.runs;
    wickets[b.bowler] = (wickets[b.bowler] || 0) + (b.isWicket ? 1 : 0);
  }
  const [batter, batterRuns] = top(runs);
  const [bowler, bowlerWickets] = top(wickets);
  const fours = balls.filter((b) => b.runs === 4).length;
  const sixes = balls.filter((b) => b.runs === 6).length;

  const title = `${last.battingTeam}: ${last.score}/${last.wickets} in ${Math.floor(last.legalBalls / 6)}.${last.legalBalls % 6} overs`;
  const highlights = [
    `Top scorer: ${batter} (runs: ${batterRuns})`,
    `Best bowler: ${bowler} (wickets: ${bowlerWickets})`,
    `Boundaries: fours ${fours}, sixes ${sixes}`,
  ];
  let text = `${last.battingTeam} have finished their innings, with ${batter} leading the scoring.`;
  let source = "template";

  // only spend an AI call when someone is watching
  if (hasWatchers(matchId)) {
    try {
      const reply = await askAI(
        "Write a lively two-sentence cricket innings summary using only these facts. Invent nothing. Write no numbers.",
        JSON.stringify({ title, highlights }),
      );
      // longest names first, so "Player 1" doesn't break "Player 11"
      const names = [...Object.keys(runs), ...Object.keys(wickets)].sort(
        (a, b) => b.length - a.length,
      );
      const rest = names.reduce((s, name) => s.replaceAll(name, ""), reply);
      if (!/\d/.test(rest)) [text, source] = [reply, "ai"];
    } catch (error) {
      console.warn("Summary:", error.message);
    }
  }

  await Match.updateOne(
    { matchId },
    { summary: { gameNo, innings, title, text, highlights, source } },
  );
}
