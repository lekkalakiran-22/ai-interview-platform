const Interview = require("../models/Interview");
const { generateQuestions } = require("../services/aiService");

exports.startInterview = async (req, res) => {
  try {
    const { role, difficulty = "Medium", questions = 5 } = req.body;

    if (!role || typeof role !== "string" || !role.trim()) {
      return res.status(400).json({
        success: false,
        message: "Interview role is required",
      });
    }

    const questionCount = Math.max(3, Math.min(30, parseInt(questions, 10) || 5));
    const generatedQuestions = await generateQuestions(role.trim(), difficulty, questionCount);

    const interviewQuestions = generatedQuestions.map((item) => ({
      question: item.question,
      answer: "",
      score: 0,
      feedback: "",
    }));

    const interview = await Interview.create({
      user: req.user._id,
      role: role.trim(),
      difficulty,
      questions: interviewQuestions,
      overallScore: 0,
      completed: false,
    });

    res.status(200).json({
      success: true,
      interviewId: interview._id,
      questions: generatedQuestions,
    });
  } catch (err) {
    console.error("Interview Start Error:", err.message);

    res.status(500).json({
      success: false,
      message: err.message || "Failed to generate interview questions",
    });
  }
};

exports.getInterview = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    res.json({
      success: true,
      interview,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getUserInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      interviews,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.saveInterview = async (req, res) => {
  try {
    const {
      interviewId,
      answers,
      overallScore,
      technicalScore,
      communicationScore,
      strengths,
      weaknesses,
      feedback,
    } = req.body;

    const interview = await Interview.findById(interviewId);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    if (Array.isArray(answers) && interview.questions) {
      interview.questions = interview.questions.map((q, index) => ({
        ...q,
        answer: answers[index]?.answer || q.answer || "",
      }));
    }

    interview.overallScore = Number(overallScore) || 0;
    interview.technicalScore = Number(technicalScore) || interview.overallScore;
    interview.communicationScore = Number(communicationScore) || interview.overallScore;
    interview.strengths = Array.isArray(strengths) ? strengths : [];
    interview.weaknesses = Array.isArray(weaknesses) ? weaknesses : [];
    interview.improvements = interview.weaknesses;
    interview.feedback = feedback || "";
    interview.aiFeedback = feedback || "";
    interview.completed = true;

    await interview.save();

    res.json({
      success: true,
      interview,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.deleteInterview = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    if (interview.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
    }

    await Interview.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Interview deleted successfully",
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};