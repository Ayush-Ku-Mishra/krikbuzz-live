import Ball from "../models/Ball.js";
import Prediction from "../models/Prediction.js";
import { broadcast, onOpenOver, shareOpenOver } from "../sockets/hub.js";

export const BUCKETS = ["0-5", "6-10", "11+"];

export const bucketFor = (runs) =>
  runs <= 5 ? "0-5" : runs <= 10 ? "6-10" : "11+";

export function pointsFor(guess, actual) {
  const gap = Math.abs(BUCKETS.indexOf(guess) - BUCKETS.indexOf(actual));
  return gap === 0 ? 10 : gap === 1 ? 3 : 0;
}

// Which over can fans predict after this ball?
export function nextOpenOver(ball, nextState) {
  const sameInnings =
    nextState.gameNo === ball.gameNo && nextState.innings === ball.innings;

  if (sameInnings && ball.over < 20) {
    return {
      gameNo: ball.gameNo,
      innings: ball.innings,
      over: ball.over + 1,
    };
  }

  if (ball.innings === 1) {
    return {
      gameNo: ball.gameNo,
      innings: 2,
      over: 1,
    };
  }

  return {
    gameNo: ball.gameNo + 1,
    innings: 1,
    over: 1,
  };
}

let open = null;

export const getOpenOver = () => open;

export const updateOpenOver = (ball, nextState) => {
  open = nextOpenOver(ball, nextState);
  shareOpenOver(open);
  return open;
};

// instances without the simulator learn the open over from Redis
onOpenOver((value) => (open = value));

// Calculate points for a completed over
export async function scoreOver({ matchId, gameNo, innings, over }) {
  const filter = { matchId, gameNo, innings, over };

  const balls = await Ball.find(filter).lean();

  // No balls found for this over
  if (!balls.length) return;

  const actual = bucketFor(
    balls.reduce((sum, b) => sum + b.runs + b.extras, 0),
  );

  await Promise.all(
    BUCKETS.map((bucket) =>
      Prediction.updateMany(
        { ...filter, bucket },
        { points: pointsFor(bucket, actual) },
      ),
    ),
  );

  broadcast(matchId, { type: "leaderboard" });
}

// Recover completed but unscored predictions after server restart
export async function scorePending(matchId) {
  const last = await Ball.findOne({ matchId }).sort({ seq: -1 }).lean();

  if (!last) return;

  const overDone = last.isLegal && last.legalBalls % 6 === 0;

  const finished = (p) =>
    last.gameNo !== p.gameNo
      ? last.gameNo > p.gameNo
      : last.innings !== p.innings
        ? last.innings > p.innings
        : last.over > p.over || (last.over === p.over && overDone);

  const pending = await Prediction.find({
    matchId,
    points: null,
  }).lean();

  for (const p of pending.filter(finished)) {
    await scoreOver(p);
  }
}
