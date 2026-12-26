import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    matchId: String,
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
    text: String,
  },
  { timestamps: true },
);

export default mongoose.model("ChatMessage", schema);
