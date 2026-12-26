
import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "My Resume",
      trim: true
    },

    personalInfo: {
      fullName: { type: String, trim: true },
      email: { type: String, trim: true, lowercase: true },
      phone: { type: String, trim: true },
      location: { type: String, trim: true },
      linkedin: { type: String, trim: true },
      github: { type: String, trim: true },
      summary: { type: String, trim: true }
    },

    education: [
      {
        degree: String,
        institution: String,
        year: String,
        cgpa: String
      }
    ],

    skills: {
      type: [String],
      default: []
    },

    projects: [
      {
        title: String,
        description: String,
        technologies: {
          type: [String],
          default: []
        }
      }
    ],

    experience: [
      {
        company: String,
        role: String,
        duration: String,
        description: String
      }
    ],

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  {
    timestamps: true
  }
);

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
