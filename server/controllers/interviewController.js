const Interview = require("../models/Interview");
const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

exports.startInterview = async (req, res) => {
  try {
    const { role, difficulty, questions = 10 } = req.body;

    if (!role) {
      return res.status(400).json({
        success: false,
        message: "Role is required",
      });
    }

    const prompt = `
Generate ${questions} interview questions.

Role: ${role}
Difficulty: ${difficulty}

Return ONLY valid JSON.

{
  "questions":[
    {
      "question":"Question text"
    }
  ]
}
`;

    const completion =
      await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      });

    const response =
      completion.choices[0].message.content
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

    const parsed = JSON.parse(response);

    const generatedQuestions = parsed.questions || [];

    const interview = await Interview.create({
      user: req.user._id,
      role,
      difficulty,
      questions: generatedQuestions,
      overallScore: 0,
      completed: false,
    });

    res.status(200).json({
      success: true,
      interviewId: interview._id,
      questions: generatedQuestions,
    });

  } catch (err) {
    console.error("Interview Start Error:");
    console.error(err);

    res.status(500).json({
      success: false,
      message: err.message,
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

    interview.questions = interview.questions.map((q, index) => ({
      ...q,
      answer: answers[index]?.answer || "",
    }));

    interview.overallScore = overallScore;
    interview.strengths = strengths || [];
    interview.weaknesses = weaknesses || [];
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