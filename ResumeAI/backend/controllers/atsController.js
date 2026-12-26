import mongoose from "mongoose";
import { analyzeResume } from "../services/atsEngine.js";
import { rewriteResumeText } from "../services/aiRewriter.js";
import Analysis from "../models/Analysis.js";

// POST /api/ats/analyze
export const checkATS = async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body || {};

    const result = analyzeResume(resumeText, jobDescription);

    let savedAnalysisId = null;

    if (req.user?._id && mongoose.connection.readyState === 1) {
      const saved = await Analysis.create({
        userId: req.user._id,
        detectedRole: result.detectedRole,
        score: result.score,
        semanticScore: result.breakdown.semantic,
        breakdown: {
          keyword: result.breakdown.keyword,
          semantic: result.breakdown.semantic,
          skills: result.breakdown.skills,
          structure: result.breakdown.structure,
          length: result.breakdown.length
        },
        matchedSkills: result.matchedSkills,
        contextualSkills: result.contextualSkills,
        missingSkills: result.missingSkills,
        resumeSnippet: resumeText.trim().slice(0, 220),
        jobSnippet: jobDescription.trim().slice(0, 220)
      });
      savedAnalysisId = saved._id;
    }

    return res.status(200).json({
      success: true,
      message: "ATS analysis completed",
      data: {
        ...result,
        analysisId: savedAnalysisId
      }
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// POST /api/ats/rewrite
export const rewriteText = async (req, res) => {
  try {
    const { text, jobDescription, mode, tone } = req.body || {};
    const result = await rewriteResumeText({ text, jobDescription, mode, tone });

    return res.status(200).json({
      success: true,
      message: "Text rewritten successfully",
      data: result
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// GET /api/ats/history (protected)
export const getHistory = async (req, res) => {
  try {
    const history = await Analysis.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);

    return res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE /api/ats/history/:id (protected)
export const deleteHistoryItem = async (req, res) => {
  try {
    const deleted = await Analysis.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Analysis record not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Analysis record deleted."
    });
  } catch {
    return res.status(400).json({
      success: false,
      message: "Invalid analysis ID."
    });
  }
};
