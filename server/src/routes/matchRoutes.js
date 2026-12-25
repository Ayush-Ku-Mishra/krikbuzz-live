import { Router } from "express";
import {
  getMatches,
  getBalls,
  getState,
} from "../controllers/matchController.js";

const router = Router();
router.get("/", getMatches);
router.get("/:id/balls", getBalls);
router.get("/:id/state", getState);

export default router;
