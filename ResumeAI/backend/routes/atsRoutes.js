import express from "express";
import {
  checkATS,
  rewriteText,
  getHistory,
  deleteHistoryItem
} from "../controllers/atsController.js";
import { optionalAuth, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/analyze", optionalAuth, checkATS);
router.post("/rewrite", optionalAuth, rewriteText);
router.get("/history", protect, getHistory);
router.delete("/history/:id", protect, deleteHistoryItem);

export default router;
