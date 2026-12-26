import express from "express";
import { checkATS } from "../controllers/atsController.js";

const router = express.Router();

router.post("/analyze", checkATS);

export default router;