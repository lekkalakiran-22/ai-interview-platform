const Groq = require("groq-sdk");
const Interview = require("../models/Interview");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

exports.evaluateInterview = async (req, res) => {
  try {
    const { role, difficulty, answers } = req.body;
  console.log("Request Body:", req.body);
console.log("User:", req.user);
    const prompt = `
You are a senior technical interviewer.

Evaluate the following interview answers for a ${role} developer.

Candidate Answers:
${JSON.stringify(answers)}

Return ONLY valid JSON.

Do not use markdown.
Do not use triple backticks.

Format:

{
  "overallScore":85,
  "technicalScore":90,
  "communicationScore":80,
  "strengths":["React","Problem Solving"],
  "weaknesses":["MongoDB"],
  "feedback":"Detailed feedback."
}
`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.4,
    });

    const content = completion.choices[0].message.content;

    console.log("Groq Response:");
    console.log(content);

    const cleaned = content
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const result = JSON.parse(cleaned);
    console.log("AI Result:", result);

    if (req.user) {
      const interview = new Interview({
        user: req.user._id,
        role,
        difficulty,
        answers,
        overallScore: result.overallScore,
        technicalScore: result.technicalScore,
        communicationScore: result.communicationScore,
        strengths: result.strengths,
        improvements: result.weaknesses,
        feedback: result.feedback,
      });

      await interview.save();
    }

    res.status(200).json(result);

  } catch (err) {
    console.error("Evaluation Error:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};