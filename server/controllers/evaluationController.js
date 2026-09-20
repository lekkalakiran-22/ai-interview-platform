const Interview = require("../models/Interview");
const { evaluateInterviewAnswers } = require("../services/aiService");

exports.evaluateInterview = async (req, res) => {
  try {
    const { role, difficulty = "Medium", answers = [] } = req.body;

    if (!role) {
      return res.status(400).json({
        success: false,
        message: "Role is required for evaluation",
      });
    }

    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No answers provided for evaluation",
      });
    }

    const result = await evaluateInterviewAnswers(role, difficulty, answers);

    let interviewId = null;

    if (req.user) {
      const formattedQuestions = answers.map((item) => ({
        question: item.question || "",
        answer: item.answer || "",
        feedback: "",
        score: result.overallScore,
      }));

      const interview = new Interview({
        user: req.user._id,
        role,
        difficulty,
        questions: formattedQuestions,
        overallScore: result.overallScore,
        technicalScore: result.technicalScore,
        communicationScore: result.communicationScore,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
        improvements: result.weaknesses,
        feedback: result.feedback,
        aiFeedback: result.feedback,
        completed: true,
      });

      const saved = await interview.save();
      interviewId = saved._id;
    }

    res.status(200).json({
      ...result,
      interviewId,
    });
  } catch (err) {
    console.error("Evaluation Error:", err.message);

    res.status(500).json({
      success: false,
      message: err.message || "Failed to evaluate interview answers",
    });
  }
};