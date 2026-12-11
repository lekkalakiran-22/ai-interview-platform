const Interview = require("../models/Interview");
const {
  evaluateInterviewAnswers,
  evaluateSingleAnswer,
} = require("../services/aiService");

exports.evaluateSingleQuestion = async (req, res, next) => {
  try {
    const {
      interviewId,
      questionIndex,
      question,
      answer,
      role = "Software Engineer",
      technology = "",
      difficulty = "Medium",
    } = req.body;

    let session = null;
    if (interviewId) {
      session = await Interview.findById(interviewId);

      if (!session) {
        return res.status(404).json({
          success: false,
          message: "Interview session not found",
        });
      }

      if (session.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized access to this interview evaluation",
        });
      }
    }

    const effectiveRole = session?.role || role;
    const effectiveTech = session?.technology || technology || effectiveRole;
    const effectiveDifficulty = session?.difficulty || difficulty;

    const evaluation = await evaluateSingleAnswer({
      question,
      answer,
      role: effectiveRole,
      technology: effectiveTech,
      difficulty: effectiveDifficulty,
    });

    let averagePracticeScore = evaluation.score;

    if (session) {
      const targetIdx =
        typeof questionIndex === "number" &&
        questionIndex >= 0 &&
        questionIndex < session.questions.length
          ? questionIndex
          : session.questions.findIndex(
              (q) => q.question?.trim() === question.trim()
            );

      if (targetIdx === -1) {
        session.questions.push({
          question: question.trim(),
          answer: answer.trim(),
          score: evaluation.score,
          strengths: evaluation.strengths,
          improvements: evaluation.improvements,
          feedback: evaluation.overallFeedback,
          evaluatedAt: new Date(),
        });
      } else {
        session.questions[targetIdx].answer = answer.trim();
        session.questions[targetIdx].score = evaluation.score;
        session.questions[targetIdx].strengths = evaluation.strengths;
        session.questions[targetIdx].improvements = evaluation.improvements;
        session.questions[targetIdx].feedback = evaluation.overallFeedback;
        session.questions[targetIdx].evaluatedAt = new Date();
      }

      const practicedScores = session.questions
        .filter((q) => q.evaluatedAt || (Array.isArray(q.strengths) && q.strengths.length > 0))
        .map((q) => Number(q.score))
        .filter((n) => !Number.isNaN(n));

      if (practicedScores.length > 0) {
        averagePracticeScore =
          Math.round(
            (practicedScores.reduce((sum, n) => sum + n, 0) / practicedScores.length) * 10
          ) / 10;
        session.averagePracticeScore = averagePracticeScore;
      }

      await session.save();
    }

    return res.status(200).json({
      success: true,
      evaluation,
      questionIndex: typeof questionIndex === "number" ? questionIndex : 0,
      averagePracticeScore,
      interviewId: session?._id || null,
    });
  } catch (err) {
    return next(err);
  }
};

exports.evaluateInterview = async (req, res, next) => {
  try {
    const {
      interviewId: requestedInterviewId,
      role,
      technology = "",
      difficulty = "Medium",
      answers = [],
      monitoring,
    } = req.body;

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

    let existingSession = null;
    if (requestedInterviewId && req.user) {
      existingSession = await Interview.findById(requestedInterviewId);
      if (
        existingSession &&
        existingSession.user.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized access to this interview session",
        });
      }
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
      const existingQuestions = existingSession?.questions || [];
      const formattedQuestions = answers.map((item, idx) => {
        const prevQ = existingQuestions[idx];
        const hasPracticeEval = Boolean(prevQ?.evaluatedAt);
        return {
          question: item.question || prevQ?.question || "",
          answer: item.answer || prevQ?.answer || "",
          feedback: hasPracticeEval ? prevQ.feedback : "",
          score: hasPracticeEval ? prevQ.score : result.overallScore,
          strengths: hasPracticeEval ? prevQ.strengths : [],
          improvements: hasPracticeEval ? prevQ.improvements : [],
          evaluatedAt: prevQ?.evaluatedAt || undefined,
        };
      });

      const interviewData = {
        user: req.user._id,
        role,
        technology: (technology || existingSession?.technology || role).trim(),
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
        if (existingSession) {
          Object.assign(existingSession, interviewData);
          const saved = await existingSession.save();
          interviewId = saved._id;
        } else {
          const interview = new Interview(interviewData);
          const saved = await interview.save();
          interviewId = saved._id;
        }
      } catch (saveErr) {
        // Fallback: If monitoring persistence encounters an issue, save without monitoring to prevent interview failure
        console.error("Monitoring Save Notice:", saveErr.message);
        try {
          delete interviewData.monitoring;
          if (existingSession) {
            Object.assign(existingSession, interviewData);
            const savedFallback = await existingSession.save();
            interviewId = savedFallback._id;
          } else {
            const fallbackInterview = new Interview(interviewData);
            const savedFallback = await fallbackInterview.save();
            interviewId = savedFallback._id;
          }
        } catch (fatalSaveErr) {
          console.error("Interview Save Error:", fatalSaveErr.message);
        }
      }
    }

    return res.status(200).json({
      ...result,
      interviewId,
      monitoring: sanitizedMonitoring,
    });
  } catch (err) {
    return next(err);
  }
};