import bcrypt from "bcryptjs";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import User from "../models/User.js";
import { authResponse } from "../services/authService.js";

initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });

const isText = (value) => typeof value === "string" && value.trim() !== "";
const fail = (res, status, message) => res.status(status).json({ message });

export async function signup(req, res) {
  const { name, email, password } = req.body || {};

  if (![name, email, password].every(isText))
    return fail(res, 400, "Name, email and password are required");

  if (!/^\S+@\S+\.\S+$/.test(email.trim()))
    return fail(res, 400, "Enter a valid email");

  // New validation checks
  if (name.trim().length < 2 || name.trim().length > 50)
    return fail(res, 400, "Name must be 2 to 50 characters");

  if (email.trim().length > 254) return fail(res, 400, "Email is too long");

  if (password.length < 6 || password.length > 72)
    return fail(res, 400, "Password must be 6 to 72 characters");

  const cleanEmail = email.trim().toLowerCase();

  if (await User.exists({ email: cleanEmail }))
    return fail(res, 409, "Email already registered");

  // Role is NOT read from the request, so everyone signs up as a fan
  const user = await User.create({
    name: name.trim(),
    email: cleanEmail,
    passwordHash: await bcrypt.hash(password, 10),
  });

  res.status(201).json(authResponse(user));
}

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (![email, password].every(isText))
    return fail(res, 400, "Email and password are required");

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+passwordHash",
  );
  const ok =
    user?.passwordHash && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) return fail(res, 401, "Invalid email or password");
  res.json(authResponse(user));
}

export async function googleLogin(req, res) {
  const { idToken } = req.body || {};
  if (!isText(idToken)) return fail(res, 400, "idToken is required");

  let google;
  try {
    google = await getAuth().verifyIdToken(idToken);
  } catch {
    return fail(res, 401, "Invalid Google token");
  }
  if (!google.email || !google.email_verified)
    return fail(res, 401, "Google email not verified");

  const email = google.email.toLowerCase();
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      email,
      name: google.name || email.split("@")[0],
      googleId: google.uid,
    });
  } else if (!user.googleId) {
    user.googleId = google.uid;
    // our signup never verified this email, so drop a fan's old password
    if (user.role !== "admin") user.passwordHash = undefined;
    await user.save();
  }
  res.json(authResponse(user));
}

export const me = (req, res) => res.json({ user: authResponse(req.user).user });
