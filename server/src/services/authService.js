import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const authResponse = (user) => ({
  token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  }),
  user: { id: user._id, name: user.name, email: user.email, role: user.role },
});

// the only way to become admin
export async function seedAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;
  await User.updateOne(
    { email: ADMIN_EMAIL.toLowerCase() },
    {
      name: "Admin",
      role: "admin",
      passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10),
    },
    { upsert: true },
  );
}
