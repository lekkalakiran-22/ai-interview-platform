const Interview = require("../models/Interview");
const { generateQuestions } = require("../services/aiService");

const ALLOWED_DIFFICULTIES = ["Easy", "Medium", "Hard"];
const ALLOWED_QUESTION_COUNTS = [5, 10, 15, 20];

exports.startInterview = async (req, res, next) => {
  try {
    const { role, difficulty = "Medium", questions = 5 } = req.body;

    if (!role || typeof role !== "string" || !role.trim()) {
      return res.status(400).json({
        success: false,
        message: "Interview role is required",
      });
    }

    if (!ALLOWED_DIFFICULTIES.includes(difficulty)) {
      return res.status(400).json({
        success: false,
        message: "Difficulty must be Easy, Medium, or Hard.",
      });
    }

    const questionCount = Number(questions);
    if (!Number.isInteger(questionCount) || !ALLOWED_QUESTION_COUNTS.includes(questionCount)) {
      return res.status(400).json({
        success: false,
        message: "Number of questions must be 5, 10, 15, or 20.",
      });
    }

    const generatedQuestions = await generateQuestions(
      role.trim(),
      difficulty,
      questionCount
    );

    if (!Array.isArray(generatedQuestions) || generatedQuestions.length !== questionCount) {
      return res.status(502).json({
        success: false,
        message: `Unable to generate all ${questionCount} questions. Please try again.`,
      });
    }

    const interviewQuestions = generatedQuestions.map((item) => ({
      question: item.question,
      answer: "",
      score: 0,
      feedback: "",
    }));

    const interview = await Interview.create({
      user: req.user._id,
      role: role.trim(),
      technology: (req.body.technology || role).trim(),
      difficulty,
      questions: interviewQuestions,
      overallScore: 0,
      completed: false,
    });

    return res.status(200).json({
      success: true,
      interviewId: interview._id,
      questions: generatedQuestions,
    });
  } catch (err) {
    return next(err);
  }
};

exports.getInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    if (
      interview.user.toString() !== req.user._id.toString() &&
      (!req.user.isAdmin || req.user.isDemo)
    ) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access to interview",
      });
    }

    return res.json({
      success: true,
      interview,
    });
  } catch (err) {
    return next(err);
  }
};

exports.getUserInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.json({
      success: true,
      interviews,
    });
  } catch (err) {
    return next(err);
  }
};

exports.saveInterview = async (req, res, next) => {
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

    if (interview.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized",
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

    return res.json({
      success: true,
      interview,
    });
  } catch (err) {
    return next(err);
  }
};

exports.deleteInterview = async (req, res, next) => {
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

    return res.json({
      success: true,
      message: "Interview deleted successfully",
    });
  } catch (err) {
    return next(err);
  }
};