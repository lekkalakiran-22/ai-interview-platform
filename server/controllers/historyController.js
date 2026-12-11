const Interview = require("../models/Interview");

function computeSessionMeta(sessionDoc) {
  const session = sessionDoc.toObject ? sessionDoc.toObject() : { ...sessionDoc };
  const questions = Array.isArray(session.questions) ? session.questions : [];
  const practicedScores = questions
    .filter((q) => q.evaluatedAt || (Array.isArray(q.strengths) && q.strengths.length > 0))
    .map((q) => Number(q.score))
    .filter((n) => !Number.isNaN(n));

  const averagePracticeScore =
    practicedScores.length > 0
      ? Math.round((practicedScores.reduce((sum, n) => sum + n, 0) / practicedScores.length) * 10) / 10
      : session.averagePracticeScore ?? null;

  return {
    ...session,
    technology: session.technology || session.role,
    questionCount: questions.length,
    averagePracticeScore,
  };
}

exports.getHistory = async (req, res, next) => {
  try {
    const interviews = await Interview.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    const history = interviews.map(computeSessionMeta);

    return res.status(200).json({
      success: true,
      history,
    });
  } catch (err) {
    return next(err);
  }
};

exports.getHistoryById = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview session not found",
      });
    }

    if (interview.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access to this interview session",
      });
    }

    return res.status(200).json({
      success: true,
      session: computeSessionMeta(interview),
    });
  } catch (err) {
    return next(err);
  }
};