import Resume from "../models/Resume.js";
import Analysis from "../models/Analysis.js";

// GET /api/dashboard
export const getDashboardData = async (req, res) => {
  try {
    const userId = req.user._id;

    const [resumes, analyses] = await Promise.all([
      Resume.find({ userId }).sort({ updatedAt: -1 }),
      Analysis.find({ userId }).sort({ createdAt: -1 }).limit(12)
    ]);

    const totalScans = await Analysis.countDocuments({ userId });

    const averageScore = analyses.length
      ? Math.round(
          analyses.reduce((sum, item) => sum + (item.score || 0), 0) /
            analyses.length
        )
      : 0;

    const bestScore = analyses.length
      ? Math.max(...analyses.map((item) => item.score || 0))
      : 0;

    const averageSemantic = analyses.length
      ? Math.round(
          analyses.reduce((sum, item) => sum + (item.semanticScore || 0), 0) /
            analyses.length
        )
      : 0;

    const skillGapCounts = {};
    for (const scan of analyses) {
      for (const skill of scan.missingSkills || []) {
        skillGapCounts[skill] = (skillGapCounts[skill] || 0) + 1;
      }
    }

    const topSkillGaps = Object.entries(skillGapCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([skill, count]) => ({ skill, count }));

    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          targetRole: req.user.targetRole || ""
        },
        stats: {
          totalResumes: resumes.length,
          totalScans,
          averageScore,
          bestScore,
          averageSemantic
        },
        topSkillGaps,
        recentResumes: resumes.slice(0, 6),
        recentAnalyses: analyses
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to load dashboard data."
    });
  }
};
