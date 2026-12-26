import mongoose from "mongoose";

const ballSchema = new mongoose.Schema(
  {
    matchId: String,
    seq: Number,
    gameNo: Number,
    innings: Number,
    over: Number, // 1 to 20
    ballInOver: Number, // counts legal balls
    battingTeam: String,
    batter: String,
    bowler: String,
    runs: Number, // off the bat
    extras: Number,
    extraType: String,
    isWicket: Boolean,
    isLegal: Boolean,
    score: Number, // totals AFTER this ball
    wickets: Number,
    legalBalls: Number,
    target: Number,
    commentary: { type: String, default: "" },
    commentarySource: String,
    nextState: Object, // what the simulator needs for the next ball
  },
  { timestamps: true },
);

ballSchema.index({ matchId: 1, seq: 1 }, { unique: true });

export default mongoose.model("Ball", ballSchema);
