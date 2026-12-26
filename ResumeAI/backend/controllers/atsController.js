import { analyzeResume } from "../services/atsEngine.js";

export const checkATS = (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body || {};

    const result = analyzeResume(resumeText, jobDescription);

    return res.status(200).json({
      success: true,
      message: "ATS analysis completed",
      data: result
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
