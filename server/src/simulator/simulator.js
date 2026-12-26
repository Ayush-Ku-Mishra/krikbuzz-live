import Ball from "../models/Ball.js";
import Match from "../models/Match.js";
import TEAMS from "./teams.js";
import { applyBall, startState } from "../services/scoreService.js";
import { broadcast } from "../sockets/hub.js";
import { addCommentary } from "../services/commentaryService.js";
import { updateOpenOver, scoreOver } from "../services/predictionService.js";
import toPublic from "../utils/toPublic.js";
import { summarizeInnings } from "../services/summaryService.js";

const MATCH_ID = "demo";

const OUTCOMES = [
  ...[0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2, 2, 3, 4, 4, 6].map((runs) => ({
    runs,
  })),
  { type: "wicket" },
  { type: "wide" },
  { type: "noball" },
  { type: "bye", runs: 1 },
  { type: "legbye", runs: 1 },
];

// Cache the latest saved ball
let last = null;

async function bowlOneBall() {
  // Fetch from database only when cache is empty
  if (!last) {
    last = await Ball.findOne({ matchId: MATCH_ID }).sort({ seq: -1 }).lean();
  }

  const state = last ? last.nextState : startState();

  const batting = TEAMS[state.innings - 1];
  const bowling = TEAMS[2 - state.innings];

  const outcome = OUTCOMES[Math.floor(Math.random() * OUTCOMES.length)];

  const { ball, nextState } = applyBall(state, outcome);

  // Lock the previous over and open the next prediction over
  updateOpenOver(ball, nextState);

  const saved = await Ball.create({
    ...ball,
    matchId: MATCH_ID,
    seq: last ? last.seq + 1 : 1,
    battingTeam: batting.name,
    batter: batting.players[state.striker],
    bowler: bowling.players[10 - ((ball.over - 1) % 5)],
    nextState,
  });

  // Update cache immediately after saving
  last = saved.toObject();

  // Broadcast ball to connected fans
  broadcast(MATCH_ID, toPublic(saved.toObject()));

  // Score the completed over in the background
  const overEnded =
    (ball.isLegal && ball.legalBalls % 6 === 0) ||
    nextState.innings !== state.innings;

  if (overEnded) {
    scoreOver(saved.toObject()).catch((e) =>
      console.error("Scoring:", e.message),
    );
  }

  if (nextState.innings !== state.innings) {
    summarizeInnings(saved.toObject()).catch((e) =>
      console.error("Summary:", e.message),
    );
  }

  // Generate commentary in the background (don't delay the next ball)
  addCommentary(saved.toObject()).catch((e) =>
    console.error("Commentary:", e.message),
  );

  // Keep only recent games so the free database doesn't fill up
  if (nextState.gameNo > state.gameNo) {
    Ball.deleteMany({
      matchId: MATCH_ID,
      gameNo: { $lt: nextState.gameNo - 10 },
    }).catch((error) => {
      console.error("Cleanup failed:", error.message);
    });
  }

  // Return the newly generated ball
  return toPublic(last);
}

// Queue to prevent simultaneous ball generation
let queue = Promise.resolve();

// Generate one ball at a time
export function bowlNext() {
  const result = queue.then(bowlOneBall);

  queue = result.catch(() => {
    last = null;
  });

  return result;
}

export async function startSimulator() {
  await Match.updateOne(
    { matchId: MATCH_ID },
    { title: "Mumbai Mavericks vs Delhi Dynamos" },
    { upsert: true },
  );

  const loop = async () => {
    const startedAt = Date.now();

    try {
      await bowlNext();
    } catch (error) {
      console.error("Simulator error:", error.message);
      last = null;
    }

    const elapsed = Date.now() - startedAt;

    if (elapsed > 3000) {
      console.warn(`Slow ball: ${elapsed} ms`);
    }

    setTimeout(loop, Math.max(0, 2000 - elapsed));
  };

  loop();
}
