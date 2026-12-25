import Match from "../models/Match.js";
import Ball from "../models/Ball.js";
import toPublic from "../utils/toPublic.js";

export async function getMatches(req, res) {
  const matches = await Match.find().select("-_id matchId title").lean();
  res.json({
    matches: matches.map((m) => ({ id: m.matchId, title: m.title })),
  });
}

export async function getBalls(req, res) {
  const since = Number(req.query.since) || 0;
  const balls = await Ball.find({ matchId: req.params.id, seq: { $gt: since } })
    .sort({ seq: 1 })
    .lean();
  res.json({ balls: balls.map(toPublic) });
}

export async function getState(req, res) {
  const matchId = req.params.id;
  const last = await Ball.findOne({ matchId }).sort({ seq: -1 }).lean();
  if (!last) return res.json({ balls: [], lastSeq: 0 });

  const balls = await Ball.find({
    matchId,
    gameNo: last.gameNo,
    innings: last.innings,
  })
    .sort({ seq: 1 })
    .lean();
  res.json({ balls: balls.map(toPublic), lastSeq: balls.at(-1).seq });
}
