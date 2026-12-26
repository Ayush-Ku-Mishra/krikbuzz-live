import mongoose from "mongoose";

const schema = new mongoose.Schema({
  matchId: String,
  userId: mongoose.Schema.Types.ObjectId,
  userName: String,
  gameNo: Number,
  innings: Number,
  over: Number,
  bucket: String,
  points: Number, // empty until the over ends
});

// the database itself blocks double predictions
schema.index(
  { userId: 1, matchId: 1, gameNo: 1, innings: 1, over: 1 },
  { unique: true },
);

export default mongoose.model("Prediction", schema);
