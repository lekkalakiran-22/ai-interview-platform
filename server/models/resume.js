const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    resumeFile: {
      type: String,
      required: true,
    },

    detectedRole: String,

    atsScore: Number,

    roleMatch: Number,

    summary: String,

    technicalSkills: [String],

    missingSkills: [String],

    strengths: [String],

    weaknesses: [String],

    improvements: [String],

    recommendedProjects: [String],

    recommendedCertifications: [String],

    recommendedRoles: [String],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.Resume || mongoose.model(
  "Resume",
  resumeSchema
);