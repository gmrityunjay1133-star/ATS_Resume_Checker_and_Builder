
import express from "express";

import {
  createResume,
  getResumes,
  getResumeById,
  updateResume,
  deleteResume
} from "../controllers/resumeController.js";

const router = express.Router();

// Create a new resume
router.post("/", createResume);

// Get all resumes
router.get("/", getResumes);

// Get a single resume by ID
router.get("/:id", getResumeById);

// Update a resume
router.put("/:id", updateResume);

// Delete a resume
router.delete("/:id", deleteResume);

export default router;
