import { Router } from "express";
import { rateLimit, ipKeyGenerator } from "express-rate-limit";

import {
  signup,
  login,
  googleLogin,
  me,
} from "../controllers/authController.js";

import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Common rate limiter configuration
const limiter = (limit, extra = {}) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    message: {
      message: "Too many attempts. Try again in 15 minutes.",
    },
    ...extra,
  });

// 5 failed login attempts per email + IP within 15 minutes
const loginLimit = limiter(5, {
  skipSuccessfulRequests: true,

  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip)}:${String(req.body?.email || "")
      .trim()
      .toLowerCase()}`,
});

// Signup limit
const signupLimit = limiter(50);

// Google login limit
const googleLimit = limiter(50);

// Authentication routes
router.post("/signup", signupLimit, signup);
router.post("/login", loginLimit, login);
router.post("/google", googleLimit, googleLogin);

// Get logged-in user
router.get("/me", requireAuth, me);

export default router;
