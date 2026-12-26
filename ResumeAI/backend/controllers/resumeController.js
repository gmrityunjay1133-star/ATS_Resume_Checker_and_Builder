import Resume from "../models/Resume.js";

// CREATE RESUME (scoped to authenticated user)
export const createResume = async (req, res) => {
  try {
    const resume = await Resume.create({
      ...req.body,
      userId: req.user._id
    });

    return res.status(201).json({
      success: true,
      message: "Resume created successfully",
      data: resume
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// GET ALL RESUMES FOR CURRENT USER
export const getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id }).sort({
      updatedAt: -1
    });

    return res.status(200).json({
      success: true,
      count: resumes.length,
      data: resumes
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET SINGLE RESUME (must belong to current user)
export const getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: resume
    });
  } catch {
    return res.status(400).json({
      success: false,
      message: "Invalid resume ID"
    });
  }
};

// UPDATE RESUME (must belong to current user)
export const updateResume = async (req, res) => {
  try {
    const payload = { ...req.body };
    delete payload.userId;

    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      payload,
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Resume updated successfully",
      data: resume
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE RESUME (must belong to current user)
export const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Resume deleted successfully"
    });
  } catch {
    return res.status(400).json({
      success: false,
      message: "Invalid resume ID"
    });
  }
};
