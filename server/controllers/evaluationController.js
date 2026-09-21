const Interview = require("../models/Interview");
const { evaluateInterviewAnswers } = require("../services/aiService");

exports.evaluateInterview = async (req, res) => {
  try {
    const { role, difficulty = "Medium", answers = [], monitoring } = req.body;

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

    // Safely parse and sanitize optional session monitoring metadata
    let sanitizedMonitoring = null;
    if (monitoring && typeof monitoring === "object") {
      sanitizedMonitoring = {
        cameraEnabled: Boolean(monitoring.cameraEnabled),
        facePresentPercentage: typeof monitoring.facePresentPercentage === "number"
          ? Math.max(0, Math.min(100, Math.round(monitoring.facePresentPercentage)))
          : 100,
        faceMissingCount: typeof monitoring.faceMissingCount === "number"
          ? Math.max(0, Math.round(monitoring.faceMissingCount))
          : 0,
        multipleFaceCount: typeof monitoring.multipleFaceCount === "number"
          ? Math.max(0, Math.round(monitoring.multipleFaceCount))
          : 0,
        events: Array.isArray(monitoring.events)
          ? monitoring.events.slice(0, 200).map((evt) => ({
              type: String(evt.type || "MONITORING_EVENT").slice(0, 50),
              timestamp: evt.timestamp ? new Date(evt.timestamp) : new Date(),
              duration: typeof evt.duration === "number" ? evt.duration : 0,
              note: String(evt.note || "").slice(0, 100),
            }))
          : [],
      };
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

      const interviewData = {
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
      };

      if (sanitizedMonitoring) {
        interviewData.monitoring = sanitizedMonitoring;
      }

      try {
        const interview = new Interview(interviewData);
        const saved = await interview.save();
        interviewId = saved._id;
      } catch (saveErr) {
        // Fallback: If monitoring persistence encounters an issue, save without monitoring to prevent interview failure
        console.error("Monitoring Save Notice:", saveErr.message);
        try {
          delete interviewData.monitoring;
          const fallbackInterview = new Interview(interviewData);
          const savedFallback = await fallbackInterview.save();
          interviewId = savedFallback._id;
        } catch (fatalSaveErr) {
          console.error("Interview Save Error:", fatalSaveErr.message);
        }
      }
    }

    res.status(200).json({
      ...result,
      interviewId,
      monitoring: sanitizedMonitoring,
    });
  } catch (err) {
    console.error("Evaluation Error:", err.message);

    res.status(500).json({
      success: false,
      message: err.message || "Failed to evaluate interview answers",
    });
  }
};