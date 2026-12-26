import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, select: false }, // never returned by default
    googleId: String,
    role: { type: String, enum: ["fan", "admin"], default: "fan" },
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);
