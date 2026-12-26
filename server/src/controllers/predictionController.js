import Prediction from "../models/Prediction.js";
import { BUCKETS, getOpenOver } from "../services/predictionService.js";

const fail = (res, status, message) => res.status(status).json({ message });

export async function predict(req, res) {
  if (req.params.id !== "demo") return fail(res, 404, "Match not found");

  const innings = Number(req.body?.innings);
  const over = Number(req.body?.over);
  const bucket = req.body?.bucket;
  if (
    !Number.isInteger(innings) ||
    !Number.isInteger(over) ||
    !BUCKETS.includes(bucket)
  )
    return fail(
      res,
      400,
      "Send innings, over and a bucket of 0-5, 6-10 or 11+",
    );

  const open = getOpenOver(); // the server decides what is locked
  if (!open) return fail(res, 503, "Match is starting, try again");
  if (innings !== open.innings || over !== open.over)
    return fail(
      res,
      409,
      `Locked. Predictions are open for innings ${open.innings}, over ${open.over}`,
    );

  try {
    await Prediction.create({
      matchId: "demo",
      userId: req.user._id,
      userName: req.user.name,
      ...open,
      bucket,
    });
  } catch (error) {
    if (error.code === 11000)
      return fail(res, 409, "You already predicted this over");
    throw error;
  }
  res.status(201).json({ prediction: { innings, over, bucket } });
}

export async function getMine(req, res) {
  const open = getOpenOver();
  const mine =
    open &&
    (await Prediction.findOne({
      matchId: req.params.id,
      userId: req.user._id,
      ...open,
    }));
  res.json({ open, mine: mine?.bucket || null });
}

export async function getLeaderboard(req, res) {
  const rows = await Prediction.aggregate([
    { $match: { matchId: req.params.id } },
    {
      $group: {
        _id: "$userId",
        name: { $first: "$userName" },
        points: { $sum: "$points" },
        predictions: { $sum: 1 },
      },
    },
    { $sort: { points: -1, _id: 1 } },
    { $limit: 20 },
  ]);
  res.json({
    leaderboard: rows.map(({ _id, ...row }) => ({ userId: _id, ...row })),
  });
}
