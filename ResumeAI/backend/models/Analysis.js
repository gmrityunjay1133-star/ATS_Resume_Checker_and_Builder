import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    detectedRole: {
      type: String,
      default: "General Software Role"
    },
    score: {
      type: Number,
      required: true
    },
    semanticScore: {
      type: Number,
      default: 0
    },
    breakdown: {
      keyword: { type: Number, default: 0 },
      semantic: { type: Number, default: 0 },
      skills: { type: Number, default: 0 },
      structure: { type: Number, default: 0 },
      length: { type: Number, default: 0 }
    },
    matchedSkills: {
      type: [String],
      default: []
    },
    contextualSkills: {
      type: [String],
      default: []
    },
    missingSkills: {
      type: [String],
      default: []
    },
    resumeSnippet: {
      type: String,
      default: ""
    },
    jobSnippet: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

const Analysis = mongoose.model("Analysis", analysisSchema);

export default Analysis;
