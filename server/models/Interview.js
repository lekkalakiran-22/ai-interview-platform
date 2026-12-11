const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    role: {
      type: String,
      required: true,
    },

    technology: {
      type: String,
      default: "",
    },

    difficulty: {
      type: String,
      default: "Medium",
    },

    overallScore: {
      type: Number,
      default: 0,
    },

    averagePracticeScore: {
      type: Number,
      default: null,
    },

    technicalScore: {
      type: Number,
      default: 0,
    },

    communicationScore: {
      type: Number,
      default: 0,
    },

    questions: [
      {
        question: String,
        answer: String,
        feedback: String,
        score: Number,
        strengths: [{ type: String }],
        improvements: [{ type: String }],
        evaluatedAt: Date,
      },
    ],

    strengths: [
      {
        type: String,
      },
    ],

    weaknesses: [
      {
        type: String,
      },
    ],

    improvements: [
      {
        type: String,
      },
    ],

    suggestions: [
      {
        type: String,
      },
    ],

    feedback: {
      type: String,
      default: "",
    },

    aiFeedback: {
      type: String,
      default: "",
    },

    duration: {
      type: Number,
      default: 0,
    },

    completed: {
      type: Boolean,
      default: true,
    },

    monitoring: {
      cameraEnabled: {
        type: Boolean,
        default: false,
      },
      facePresentPercentage: {
        type: Number,
        default: 100,
      },
      faceMissingCount: {
        type: Number,
        default: 0,
      },
      multipleFaceCount: {
        type: Number,
        default: 0,
      },
      events: [
        {
          type: {
            type: String,
          },
          timestamp: {
            type: Date,
            default: Date.now,
          },
          duration: {
            type: Number,
            default: 0,
          },
          note: {
            type: String,
            default: "",
          },
        },
      ],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.Interview || mongoose.model(
  "Interview",
  interviewSchema
);