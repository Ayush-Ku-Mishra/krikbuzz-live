import { Router } from "express";

import {
  getMatches,
  getBalls,
  getState,
  simulate,
  ask,
} from "../controllers/matchController.js";

import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Public routes
router.get("/", getMatches);
router.get("/:id/balls", getBalls);
router.get("/:id/state", getState);

// Protected admin route
router.post("/:id/simulate", requireAuth, requireAdmin, simulate);

router.post("/:id/ask", requireAuth, ask);

export default router;
