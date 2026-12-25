import mongoose from "mongoose";

const matchSchema = new mongoose.Schema({
  matchId: { type: String, unique: true },
  title: String,
});

export default mongoose.model("Match", matchSchema);
