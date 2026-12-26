import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  getMatches,
  getBalls,
  getState,
  simulate,
  ask,
} from "../controllers/matchController.js";

import { getChat, postChat } from "../controllers/chatController.js";

import {
  predict,
  getMine,
  getLeaderboard,
} from "../controllers/predictionController.js";

import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Chat rate limiter: 5 messages per 10 seconds per user
const chatLimit = rateLimit({
  windowMs: 10 * 1000,
  limit: 5,
  keyGenerator: (req) => String(req.user._id),
  message: {
    message: "Slow down: 5 messages per 10 seconds",
  },
});

// Public routes
router.get("/", getMatches);
router.get("/:id/balls", getBalls);
router.get("/:id/state", getState);

// Chat routes
router.get("/:id/chat", getChat);
router.post("/:id/chat", requireAuth, chatLimit, postChat);

// Protected admin route
router.post("/:id/simulate", requireAuth, requireAdmin, simulate);

// AI Ask route
router.post("/:id/ask", requireAuth, ask);

// Prediction routes
router.post("/:id/predictions", requireAuth, predict);
router.get("/:id/predictions", requireAuth, getMine);
router.get("/:id/leaderboard", getLeaderboard);

export default router;
